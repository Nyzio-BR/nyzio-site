import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://nyzio.com.br/",
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
