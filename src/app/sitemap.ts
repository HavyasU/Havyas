import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { getWorksServer } from "@/lib/worksServer";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const works = await getWorksServer();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: absoluteUrl("/projects"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = works.map((work) => ({
    url: absoluteUrl(`/projects/${encodeURIComponent(work.id)}`),
    lastModified: work.createdAt ? new Date(work.createdAt) : now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...projectRoutes];
}
