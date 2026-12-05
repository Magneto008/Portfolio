import type { MetadataRoute } from "next";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = PORTFOLIO_DATA.siteUrl;
  const now = new Date();

  const projectRoutes: MetadataRoute.Sitemap = PORTFOLIO_DATA.projects.map((project) => ({
    url: `${base}/projects/${project.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85
  }));

  return [
    {
      url: base,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1
    },
    ...projectRoutes
  ];
}
