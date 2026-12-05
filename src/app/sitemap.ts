import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://littlesprig.co.uk";
  return ["", "/today", "/menu", "/coffee", "/cakes", "/visit", "/allergens", "/privacy"].map((path) => ({ url: `${base}${path}`, lastModified: new Date() }));
}
