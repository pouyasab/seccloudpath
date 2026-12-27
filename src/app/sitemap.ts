import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/articles";
import { locales } from "@/lib/i18n";

const pages = [
  { path: "", priority: 1 },
  { path: "/services", priority: 0.7 },
  { path: "/ai", priority: 0.7 },
  { path: "/about", priority: 0.6 },
  { path: "/contact", priority: 0.7 }
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.seccloudpath.com";

  return [
    ...locales.flatMap((locale) =>
      pages.map(({ path, priority }) => ({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority
      }))
    ),
    ...locales.flatMap((locale) => {
      const articles = getArticles(locale);
      if (!articles.length) return [];
      return [
        { url: `${baseUrl}/${locale}/blog`, lastModified: articles[0].date },
        ...articles.map((a) => ({
          url: `${baseUrl}/${locale}/blog/${a.slug}`,
          lastModified: a.reviewed > a.date ? a.reviewed : a.date
        }))
      ];
    })
  ];
}

