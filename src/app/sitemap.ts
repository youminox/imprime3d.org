import type { MetadataRoute } from "next";
import {
  getAllPosts,
  getAllCategories,
  getPostsByCategory,
  SITE_URL,
  CONTENT_LAST_REVIEWED,
} from "@/lib/data";

function parsePostDate(raw?: string): Date {
  if (!raw) return new Date(`${CONTENT_LAST_REVIEWED}T00:00:00.000Z`);
  const iso = raw.includes("T") ? raw : raw.replace(" ", "T") + "Z";
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime())
    ? new Date(`${CONTENT_LAST_REVIEWED}T00:00:00.000Z`)
    : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const categories = getAllCategories();
  const siteUpdated = new Date(`${CONTENT_LAST_REVIEWED}T00:00:00.000Z`);
  const legalUpdated = new Date("2026-11-04T00:00:00.000Z");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      lastModified: legalUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/hola-hablamos/`,
      lastModified: legalUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/politica-privacidad/`,
      lastModified: legalUpdated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/aviso-legal/`,
      lastModified: legalUpdated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/politica-de-cookies/`,
      lastModified: legalUpdated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => {
    const catPosts = getPostsByCategory(cat.slug);
    const latestMs = catPosts.reduce((max, p) => {
      const t = parsePostDate(p.modified || p.date).getTime();
      return t > max ? t : max;
    }, legalUpdated.getTime());

    return {
      url: `${SITE_URL}/${cat.slug}/`,
      lastModified: new Date(latestMs),
      changeFrequency: "weekly",
      priority: 0.85,
    };
  });

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/${post.category}/${post.slug}/`,
    lastModified: parsePostDate(post.modified || post.date),
    changeFrequency: "monthly",
    priority: post.isTopSeo ? 0.9 : 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...postRoutes];
}
