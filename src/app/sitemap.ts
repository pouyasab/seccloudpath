import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/articles";
import { locales } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.seccloudpath.com";

  return [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${baseUrl}/services`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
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

