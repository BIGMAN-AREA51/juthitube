import type { Platform } from "@/lib/downloader";

export const platformNames = {
  youtube: "YouTube",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
} satisfies Record<Platform, string>;

export function PlatformMark({ platform }: { platform: Platform }) {
  return (
    <svg className="jt-platform-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      {platform === "youtube" && (
        <path fillRule="evenodd" d="M12 3.8c-1.9 0-6.5.06-8.3.53A3.1 3.1 0 0 0 1.4 6.6C1.02 8.04.95 10.2.95 12s.07 3.96.45 5.4a3.1 3.1 0 0 0 2.3 2.27c1.8.47 6.4.53 8.3.53s6.5-.06 8.3-.53a3.1 3.1 0 0 0 2.3-2.27c.38-1.44.45-3.6.45-5.4s-.07-3.96-.45-5.4a3.1 3.1 0 0 0-2.3-2.27C18.5 3.86 13.9 3.8 12 3.8ZM9.93 8.32v7.36L16.27 12Z" />
      )}
      {platform === "facebook" && (
        <path d="M23 12a11 11 0 1 0-12.72 10.87v-7.69H7.49V12h2.79V9.57c0-2.76 1.64-4.28 4.15-4.28 1.21 0 2.47.22 2.47.22v2.71h-1.39c-1.36 0-1.79.85-1.79 1.72V12h3.05l-.49 3.18h-2.56v7.69A11 11 0 0 0 23 12Z" />
      )}
      {platform === "tiktok" && (
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .6.05.88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
      )}
      {platform === "instagram" && (
        <>
          <g fill="none" stroke="currentColor" strokeWidth="2.35">
            <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.65" />
            <circle cx="12" cy="12" r="4.48" />
          </g>
          <circle cx="17.86" cy="6.34" r="1.35" />
        </>
      )}
    </svg>
  );
}

function Twinkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 38 44" className={`jt-twinkle ${className}`} fill="currentColor">
      <path d="M17 2.7c.48-2.65 3.52-2.65 4 0C23.23 14.6 25.8 17.32 36 20.04c2.42.64 2.42 3.28 0 3.92C25.8 26.67 23.23 29.4 21 41.3c-.48 2.65-3.52 2.65-4 0C14.77 29.4 12.2 26.67 2 23.96c-2.42-.64-2.42-3.28 0-3.92C12.2 17.32 14.77 14.6 17 2.7Z" />
    </svg>
  );
}

export default function DownloaderHero() {
  return (
    <header className="jt-hero">
      <div className="jt-art" aria-hidden="true">
        <svg width="0" height="0" className="absolute">
          <defs>
            <radialGradient id="sunlight" cx="35%" cy="25%" r="85%">
              <stop stopColor="#fff5a2" />
              <stop offset=".55" stopColor="#ffcc2c" />
              <stop offset="1" stopColor="#ff7910" />
            </radialGradient>
          </defs>
        </svg>
        <div className="jt-play-art">
          <span className="jt-play" />
          <Twinkle className="jt-gold" />
          <Twinkle className="jt-shine" />
          <Twinkle className="jt-glint" />
        </div>
        <div className="jt-note-art">
          <span className="jt-note" />
          <Twinkle className="jt-gold" />
          <Twinkle className="jt-shine" />
          <Twinkle className="jt-glint" />
        </div>
      </div>

      <ul className="jt-platforms" aria-label="সমর্থিত প্ল্যাটফর্ম">
        {(["youtube", "facebook", "instagram", "tiktok"] as const).map((platform) => (
          <li key={platform}>
            <PlatformMark platform={platform} />{platformNames[platform]}
          </li>
        ))}
      </ul>
      <h1 className="jt-title" aria-label="JuthiTube" data-title="JuthiTube">
        <span>JuthiTube</span>
        <svg className="jt-flare" aria-hidden="true" viewBox="0 0 38 46">
          <defs>
            <linearGradient id="flare" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#ff7900" />
              <stop offset="1" stopColor="#ff4b00" />
            </linearGradient>
          </defs>
          <path d="M19 1C24 15 2 14 3 30C3 40 10 44 19 44C29 44 35 38 35 28C35 23 32 19 32 19C31 22 28 24 26 24C30 13 27 8 19 1Z" fill="url(#flare)" paintOrder="stroke fill" stroke="#fff7e9" strokeWidth="10" strokeLinejoin="round" />
          <path d="M11 35C9 29 18 26 17 19C25 26 28 32 25 37C21 44 13 42 11 35" fill="#ffcf26" />
        </svg>
      </h1>
      <p className="jt-tagline">যেকোনো ভিডিও, পছন্দের কোয়ালিটিতে — এক ক্লিকে</p>
    </header>
  );
}
