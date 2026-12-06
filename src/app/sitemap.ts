import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://scanfiti.example";
  return [
    { url: new URL("/", base).toString(), lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: new URL("/privacy", base).toString(), lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: new URL("/terms", base).toString(), lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: new URL("/contact", base).toString(), lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];
}
