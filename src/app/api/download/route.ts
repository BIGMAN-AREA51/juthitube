import { createReadStream } from "node:fs";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { db } from "@/db";
import { downloads } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import {
  baseYtDlpArgs,
  detectPlatform,
  getFfmpegPath,
  releaseJob,
  runYtDlp,
  summarizeError,
  tryAcquireJob,
} from "@/lib/downloader";
import {
  GUEST_FREE_LIMIT,
  countGuestDownloads,
  getGuestContext,
  guestSetCookie,
} from "@/lib/quota";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// Vercel serverless timeout for this route (needs Pro plan for >60s).
export const maxDuration = 300;

const AUDIO_BITRATES = [128, 192, 320] as const;
const VIDEO_HEIGHTS = [144, 240, 360, 480, 720, 1080, 1440, 2160] as const;
const JOB_TIMEOUT_MS = 15 * 60 * 1000;

function buildArgs(
  type: "audio" | "video",
  quality: number,
  dir: string,
  url: string,
): string[] {
  const args = [...baseYtDlpArgs()];

  const ffmpeg = getFfmpegPath();
  if (ffmpeg) args.push("--ffmpeg-location", ffmpeg);

  args.push("-o", path.join(dir, "%(title).120s.%(ext)s"));

  if (type === "audio") {
    // Extract the best audio and encode it to MP3 at the requested bitrate (e.g. 320 kbps).
    args.push(
      "-f",
      "ba/b",
      "-x",
      "--audio-format",
      "mp3",
      "--audio-quality",
      `${quality}K`,
    );
  } else {
    // Best video up to the requested height, merged into a single MP4 file.
    args.push(
      "-f",
      `bv*[height<=${quality}][ext=mp4]+ba[ext=m4a]/bv*[height<=${quality}]+ba/b[height<=${quality}]/b`,
      "--merge-output-format",
      "mp4",
    );
  }

  args.push(url);
  return args;
}

function contentTypeFor(file: string): string {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".mp3") return "audio/mpeg";
  if (ext === ".mp4") return "video/mp4";
  if (ext === ".m4a") return "audio/mp4";
  if (ext === ".webm") return "video/webm";
  return "application/octet-stream";
}

function contentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "'");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = (searchParams.get("url") ?? "").trim();
  const type = searchParams.get("type");
  const quality = Number(searchParams.get("quality"));

  if (type !== "audio" && type !== "video") {
    return Response.json({ error: "type must be audio or video." }, { status: 400 });
  }

  const allowed: readonly number[] = type === "audio" ? AUDIO_BITRATES : VIDEO_HEIGHTS;
  if (!allowed.includes(quality)) {
    return Response.json({ error: "Unsupported quality selected." }, { status: 400 });
  }

  const platform = detectPlatform(url);
  if (!platform) {
    return Response.json(
      { error: "Unsupported link. YouTube, Facebook, Instagram বা TikTok-এর link দিন।" },
      { status: 400 },
    );
  }

  // Access control: logged-in users are unlimited, guests get GUEST_FREE_LIMIT downloads.
  const user = await getCurrentUser();
  const guest = getGuestContext(request);
  const extraHeaders: Record<string, string> = {};
  if (guest.isNewGuest) extraHeaders["Set-Cookie"] = guestSetCookie(guest.guestId);

  if (!user) {
    const used = await countGuestDownloads(guest);
    if (used >= GUEST_FREE_LIMIT) {
      return Response.json(
        {
          code: "LOGIN_REQUIRED",
          error: `আপনার ${GUEST_FREE_LIMIT}টি free download শেষ। আরও download করতে login বা account খুলুন।`,
          usage: { unlimited: false, used, limit: GUEST_FREE_LIMIT, remaining: 0 },
        },
        { status: 403, headers: extraHeaders },
      );
    }
  }

  if (!tryAcquireJob()) {
    return Response.json(
      { error: "অনেক download চলছে। একটু পরে আবার চেষ্টা করুন।" },
      { status: 429, headers: extraHeaders },
    );
  }

  let dir: string | null = null;
  const cleanup = async () => {
    if (dir) {
      const target = dir;
      dir = null;
      await rm(target, { recursive: true, force: true }).catch(() => undefined);
    }
  };

  try {
    dir = await mkdtemp(path.join(os.tmpdir(), "vdl-"));
    const args = buildArgs(type, quality, dir, url);

    const result = await runYtDlp(args, { timeoutMs: JOB_TIMEOUT_MS });

    if (result.timedOut) {
      await cleanup();
      return Response.json(
        { error: "Download timed out. Try a lower quality." },
        { status: 504, headers: extraHeaders },
      );
    }
    if (result.code !== 0) {
      await cleanup();
      return Response.json(
        { error: summarizeError(result.stderr) },
        { status: 422, headers: extraHeaders },
      );
    }

    // Pick the final output file (ignore partial/temp files).
    const candidates = (await readdir(dir)).filter(
      (f) => !f.endsWith(".part") && !f.endsWith(".ytdl") && !f.startsWith("."),
    );

    let best: { name: string; size: number } | null = null;
    for (const name of candidates) {
      const info = await stat(path.join(dir, name));
      if (info.isFile() && (!best || info.size > best.size)) {
        best = { name, size: info.size };
      }
    }

    if (!best) {
      await cleanup();
      return Response.json(
        { error: "No output file was produced." },
        { status: 500, headers: extraHeaders },
      );
    }

    // Record the download so the guest limit is enforced for the next request.
    try {
      await db.insert(downloads).values({
        userId: user?.id ?? null,
        guestId: user ? null : guest.guestId,
        platform,
        type,
        quality,
        sourceUrl: url.slice(0, 2000),
        isGuest: !user,
      });
    } catch (error) {
      console.error("[api/download] failed to record download", error);
    }

    const filePath = path.join(dir, best.name);
    const nodeStream = createReadStream(filePath);
    nodeStream.on("close", () => {
      void cleanup();
    });
    nodeStream.on("error", () => {
      void cleanup();
    });

    const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream<Uint8Array>;

    return new Response(webStream, {
      status: 200,
      headers: {
        ...extraHeaders,
        "Content-Type": contentTypeFor(best.name),
        "Content-Length": String(best.size),
        "Content-Disposition": contentDisposition(best.name),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[api/download]", error);
    await cleanup();
    return Response.json(
      { error: "Download failed on the server." },
      { status: 500, headers: extraHeaders },
    );
  } finally {
    releaseJob();
  }
}
