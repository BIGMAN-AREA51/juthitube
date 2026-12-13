import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import ffmpegStatic from "ffmpeg-static";

export type Platform = "youtube" | "facebook" | "instagram" | "tiktok";

const ALLOWED_HOSTS: Record<Platform, string[]> = {
  youtube: ["youtube.com", "youtu.be", "youtube-nocookie.com"],
  facebook: ["facebook.com", "fb.watch", "fb.com"],
  instagram: ["instagram.com", "instagr.am"],
  // vt.tiktok.com and vm.tiktok.com short links are matched via the subdomain rule.
  tiktok: ["tiktok.com", "tiktokv.com"],
};

/** Path to the yt-dlp binary shipped by the `youtube-dl-exec` package. */
export function getYtDlpPath(): string {
  return (
    process.env.YTDLP_PATH ||
    path.join(process.cwd(), "node_modules", "youtube-dl-exec", "bin", "yt-dlp")
  );
}

/** Path to the static ffmpeg binary (used for MP3 encoding and MP4 merging). */
export function getFfmpegPath(): string | null {
  return process.env.FFMPEG_PATH || ffmpegStatic || null;
}

/**
 * Validates that the URL is an http(s) link on one of the supported platforms.
 * Returns the detected platform, or null when the URL is not supported.
 */
export function detectPlatform(rawUrl: string): Platform | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;

  const host = parsed.hostname.toLowerCase();
  for (const platform of Object.keys(ALLOWED_HOSTS) as Platform[]) {
    const match = ALLOWED_HOSTS[platform].some(
      (domain) => host === domain || host.endsWith(`.${domain}`),
    );
    if (match) return platform;
  }
  return null;
}

let cookieFileCache: string | null = null;

/**
 * Returns a Netscape-format cookies file for yt-dlp. Either point YTDLP_COOKIES_FILE
 * at an existing file, or paste the file contents into YTDLP_COOKIES_TEXT.
 */
function resolveCookiesFile(): string | null {
  if (process.env.YTDLP_COOKIES_FILE) return process.env.YTDLP_COOKIES_FILE;

  const text = process.env.YTDLP_COOKIES_TEXT;
  if (!text) return null;

  if (!cookieFileCache) {
    const file = path.join(os.tmpdir(), "juthitube-cookies.txt");
    writeFileSync(file, text.replace(/\\n/g, "\n"), { mode: 0o600 });
    cookieFileCache = file;
  }
  return cookieFileCache;
}

/** Common yt-dlp flags shared by every invocation. */
export function baseYtDlpArgs(): string[] {
  const args = [
    "--no-warnings",
    "--no-playlist",
    "--js-runtimes",
    "node",
  ];

  const cookies = resolveCookiesFile();
  if (cookies) args.push("--cookies", cookies);

  return args;
}

export type RunResult = {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
};

/**
 * Runs yt-dlp with an argument array (no shell, so user input cannot inject
 * commands). Kills the process if it runs longer than `timeoutMs`.
 */
export function runYtDlp(
  args: string[],
  options: { timeoutMs: number; maxStdoutBytes?: number },
): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(getYtDlpPath(), args, {
      stdio: ["ignore", "pipe", "pipe"],
    });

    const maxStdout = options.maxStdoutBytes ?? 20 * 1024 * 1024;
    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, options.timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      if (stdout.length < maxStdout) stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk: Buffer) => {
      if (stderr.length < 64 * 1024) stderr += chunk.toString("utf8");
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
  });
}

/** Extracts a readable error message from yt-dlp stderr output. */
export function summarizeError(stderr: string): string {
  if (/IP address is blocked/i.test(stderr)) {
    return "TikTok এই ভিডিওটি এই সার্ভারের অঞ্চল থেকে ব্লক করেছে। অন্য ভিডিওর লিংক চেষ্টা করুন।";
  }
  if (/not a bot|Sign in to confirm/i.test(stderr)) {
    return "YouTube এই সার্ভারকে bot মনে করছে। Admin-কে YouTube cookies সেট করতে হবে (YTDLP_COOKIES_TEXT), অথবা কিছুক্ষণ পর আবার চেষ্টা করুন।";
  }
  if (/login required|log in to|--cookies|rate limit/i.test(stderr)) {
    return "এই ভিডিওটি দেখতে লগইন দরকার বা অনুরোধ বেশি হয়ে গেছে। কিছুক্ষণ পর বা অন্য পাবলিক ভিডিও চেষ্টা করুন।";
  }
  const lines = stderr
    .split("\n")
    .map((l) => l.replace(/^ERROR:\s*/, "").trim())
    .filter(Boolean);
  const errorLine = lines.reverse().find((l) => !l.startsWith("["));
  return errorLine || lines[0] || "Download failed. Please try another link.";
}

/** Simple in-memory limiter so the server is not overloaded by parallel jobs. */
const globalForLimiter = globalThis as typeof globalThis & {
  __activeDownloadJobs?: number;
};
const MAX_CONCURRENT_JOBS = 3;

export function tryAcquireJob(): boolean {
  const active = globalForLimiter.__activeDownloadJobs ?? 0;
  if (active >= MAX_CONCURRENT_JOBS) return false;
  globalForLimiter.__activeDownloadJobs = active + 1;
  return true;
}

export function releaseJob(): void {
  globalForLimiter.__activeDownloadJobs = Math.max(
    0,
    (globalForLimiter.__activeDownloadJobs ?? 1) - 1,
  );
}
