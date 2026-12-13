import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: "/", lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: "/get-app", lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: "/privacy", lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: "/terms", lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];
}
