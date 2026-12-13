import { Download, LoaderCircle, Music, Video } from "lucide-react";
import type { Platform } from "@/lib/downloader";
import { PlatformMark, platformNames } from "./downloader-hero";

export type VideoInfo = {
  id: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  platform: Platform;
  heights: number[];
  videoSizes?: Record<string, number>;
};

export type Format = { type: "audio" | "video"; quality: number };
export type ActiveJob = Format & { startedAt: number };

const AUDIO_FORMATS = [
  { quality: 320, badge: "Best" },
  { quality: 192, badge: "Good" },
  { quality: 128, badge: "Small" },
];

const VIDEO_FORMATS = [
  { quality: 2160, badge: "4K" },
  { quality: 1440, badge: "2K" },
  { quality: 1080, badge: "Full HD" },
  { quality: 720, badge: "HD" },
  { quality: 480, badge: "SD" },
  { quality: 360, badge: "Low" },
  { quality: 240, badge: null },
  { quality: 144, badge: null },
];

function formatDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function formatBytes(bytes: number | null | undefined) {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (mb < 1024) return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

type Props = {
  info: VideoInfo;
  job: ActiveJob | null;
  elapsed: number;
  onDownload: (format: Format) => void;
};

export default function DownloadFormats({ info, job, elapsed, onDownload }: Props) {
  const max = info.heights[0];
  const videoOptions = VIDEO_FORMATS.filter(({ quality }) => !max || quality <= max);

  return (
    <section className="jt-results" aria-labelledby="video-heading">
      <div className="jt-video-info">
        <div className="jt-preview">
          {info.thumbnail ? (
            // Remote preview URLs are supplied by the supported platforms.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={info.thumbnail} alt={info.title} />
          ) : <Video size={38} />}
          <span>{formatDuration(info.duration)}</span>
        </div>
        <div className="min-w-0">
          <span className="jt-source">
            <PlatformMark platform={info.platform} /> {platformNames[info.platform]}
          </span>
          <h2 id="video-heading" className="line-clamp-3">{info.title}</h2>
          <p>{info.uploader ? `By ${info.uploader}` : "Uploader অজানা"}</p>
        </div>
      </div>

      {(["audio", "video"] as const).map((type) => {
        const audio = type === "audio";
        const formats = audio ? AUDIO_FORMATS : videoOptions;
        const extension = audio ? "MP3" : "MP4";
        return (
          <div className="jt-format-section" key={type}>
            <div className="jt-format-heading">
              <h3>{audio ? <Music size={21} /> : <Video size={21} />}{audio ? "Audio" : "Video"} ({extension})</h3>
              {!audio && max > 0 && <p>সর্বোচ্চ {max}p</p>}
            </div>
            <div className="jt-format-grid">
              {formats.map(({ quality, badge }) => {
                const active = job?.type === type && job.quality === quality;
                const size = formatBytes(audio
                  ? info.duration && (quality * 1000 * info.duration) / 8
                  : info.videoSizes?.[quality]);
                const name = `${quality}${audio ? " kbps" : "p"}`;
                return (
                  <button
                    key={quality}
                    type="button"
                    className="jt-format"
                    disabled={!!job}
                    aria-busy={active}
                    aria-label={`Download ${extension} ${name}${size ? `, ${size}` : ""}`}
                    onClick={() => onDownload({ type, quality })}
                  >
                    <span>
                      <strong>{name} {badge && <small>{badge}</small>}</strong>
                      <span className="jt-file-size">{extension}{size ? ` · ≈ ${size}` : ""}</span>
                    </span>
                    <span className="jt-download-icon">
                      {active ? <LoaderCircle className="jt-spin" size={19} /> : <Download size={19} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {job && (
        <div className="jt-job">
          <div className="flex items-center justify-between gap-4">
            <span role="status">
              {job.type === "audio" ? `MP3 ${job.quality} kbps` : `MP4 ${job.quality}p`} তৈরি হচ্ছে…
            </span>
            <span className="tabular-nums">{elapsed}s</span>
          </div>
          <div className="jt-progress" role="progressbar" aria-label="ডাউনলোড তৈরি হচ্ছে" />
        </div>
      )}
    </section>
  );
}
