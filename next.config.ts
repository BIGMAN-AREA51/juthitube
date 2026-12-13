import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep these packages out of the webpack bundle so their binaries
  // (yt-dlp and ffmpeg) are resolved from node_modules at runtime.
  serverExternalPackages: ["youtube-dl-exec", "ffmpeg-static"],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
