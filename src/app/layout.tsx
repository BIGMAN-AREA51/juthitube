import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/noto-sans-bengali";
import "@fontsource-variable/nunito";
import "./globals.css";

export const metadata: Metadata = {
  title: "JuthiTube — YouTube, Facebook, Instagram, TikTok Downloader",
  description:
    "JuthiTube: YouTube, Facebook, Instagram ও TikTok ভিডিও লিংক থেকে Audio MP3 (320 kbps) ও Video MP4 (1080p) ডাউনলোড করুন।",
  applicationName: "JuthiTube",
  appleWebApp: {
    capable: true,
    title: "JuthiTube",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffc7df",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <body className="antialiased">{children}</body>
    </html>
  );
}
