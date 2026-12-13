import {
  baseYtDlpArgs,
  detectPlatform,
  runYtDlp,
  summarizeError,
} from "@/lib/downloader";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// Vercel serverless timeout for this route.
export const maxDuration = 120;

type YtFormat = {
  height?: number | null;
  vcodec?: string | null;
  filesize?: number | null;
  filesize_approx?: number | null;
  tbr?: number | null;
};

type YtInfo = {
  id?: string;
  title?: string;
  thumbnail?: string;
  duration?: number | null;
  uploader?: string | null;
  extractor_key?: string;
  formats?: YtFormat[];
};

/** Rough byte estimate for a video-only format (plus a typical audio track). */
function estimateBytes(format: YtFormat, duration: number | null): number | null {
  if (format.filesize) return format.filesize;
  if (format.filesize_approx) return format.filesize_approx;
  if (!duration || !format.tbr) return null;
  const videoBytes = ((format.tbr * 1000) / 8) * duration;
  const audioBytes = ((128 * 1000) / 8) * duration;
  return Math.round(videoBytes + audioBytes);
}

export async function POST(request: Request) {
  let body: { url?: unknown };
  try {
    body = (await request.json()) as { url?: unknown };
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const url = typeof body.url === "string" ? body.url.trim() : "";
  const platform = detectPlatform(url);
  if (!platform) {
    return Response.json(
      {
        error:
          "Unsupported link. YouTube, Facebook, Instagram বা TikTok-এর valid link দিন।",
      },
      { status: 400 },
    );
  }

  try {
    const result = await runYtDlp(
      [...baseYtDlpArgs(), "--skip-download", "-J", url],
      { timeoutMs: 90_000, maxStdoutBytes: 50 * 1024 * 1024 },
    );

    if (result.timedOut) {
      return Response.json(
        { error: "Timed out while reading the video. Try again." },
        { status: 504 },
      );
    }
    if (result.code !== 0 || !result.stdout) {
      return Response.json(
        { error: summarizeError(result.stderr) },
        { status: 422 },
      );
    }

    const info = JSON.parse(result.stdout) as YtInfo;

    // Unique list of video heights available for this link, highest first.
    const heights = Array.from(
      new Set(
        (info.formats ?? [])
          .filter((f) => f.vcodec && f.vcodec !== "none" && f.height)
          .map((f) => Number(f.height)),
      ),
    ).sort((a, b) => b - a);

    // Best (largest) format per height, used for the size labels in the UI.
    const videoSizes: Record<string, number> = {};
    for (const height of heights) {
      const candidates = (info.formats ?? []).filter(
        (f) => f.vcodec && f.vcodec !== "none" && Number(f.height) === height,
      );
      let bestBytes: number | null = null;
      for (const format of candidates) {
        const bytes = estimateBytes(format, info.duration ?? null);
        if (bytes && (!bestBytes || bytes > bestBytes)) bestBytes = bytes;
      }
      if (bestBytes) videoSizes[String(height)] = bestBytes;
    }

    return Response.json({
      id: info.id ?? "",
      title: info.title ?? "Untitled",
      thumbnail: info.thumbnail ?? null,
      duration: info.duration ?? null,
      uploader: info.uploader ?? null,
      platform,
      heights,
      videoSizes,
    });
  } catch (error) {
    console.error("[api/info]", error);
    return Response.json(
      { error: "Server could not read this link." },
      { status: 500 },
    );
  }
}
