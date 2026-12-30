import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getPublishedProjects } from "@/lib/data/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;
  const staticRoutes = [
    "",
    "/about",
    "/projects",
    "/gallery",
    "/videos",
    "/leadership",
    "/members",
    "/transparency",
    "/volunteer",
    "/contact",
    "/assistant",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/transparency" ? ("daily" as const) : ("weekly" as const),
    priority: route === "" ? 1 : route === "/transparency" ? 0.9 : 0.75,
  }));

  let projectRoutes: MetadataRoute.Sitemap = [];
  try {
    const projects = await getPublishedProjects();
    projectRoutes = projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch {
    projectRoutes = [];
  }

  return [...staticRoutes, ...projectRoutes];
}
