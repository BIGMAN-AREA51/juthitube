import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JuthiTube",
    short_name: "JuthiTube",
    description:
      "JuthiTube: YouTube, Facebook, Instagram ও TikTok ভিডিও থেকে Audio MP3 (320 kbps) ও Video MP4 (1080p) ডাউনলোড।",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffd2e4",
    theme_color: "#ffc7df",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
