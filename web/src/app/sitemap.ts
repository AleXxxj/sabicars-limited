import type { MetadataRoute } from "next";
import { INVENTORY_SHORTCUTS } from "@/lib/navigation";
import { masterSource } from "@/lib/media";
import { publishedAnswers } from "@/lib/repositories/ask";
import { publishedPosts } from "@/lib/repositories/blog";
import { comparisonPairs } from "@/lib/repositories/comparisons";
import { searchTerms, sitemapVehicles } from "@/lib/repositories/vehicles";
import { modelFamily, onlyModelOf, termHref } from "@/lib/seo/search-terms";
import { siteUrl } from "@/lib/site";

/**
 * Every page worth finding, and every photograph on them.
 *
 * - Each vehicle, with all its photos listed, so Google Images indexes the
 *   whole stock — each image tied to a page titled "… for sale in Lagos".
 * - A page per make and model family with stock ("Toyota Highlander price in
 *   Nigeria"), generated from the inventory itself. A make with one model on
 *   sale is left to that model's page (onlyModelOf).
 * - Comparisons of two different cars (lib/compare.ts).
 *
 * `lastModified` is the date the page's own cars last changed, never "today":
 * Google reads the dates only while they prove true, and a sitemap that says
 * every page changed with every car teaches it to stop looking.
 *
 * Rebuilt hourly (and whenever staff change a vehicle), so a car listed this
 * morning reaches search engines without a redeploy. A sitemap entry that
 * 404s costs crawl trust, so sold-out families are left out.
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [vehicles, terms, posts, answers, pairs] = await Promise.all([sitemapVehicles(), searchTerms(), publishedPosts(), publishedAnswers(), comparisonPairs()]);
  /** When any of these cars last changed; nothing when there are none. */
  const latest = (cars: { updatedAt: Date }[]) => (cars.length ? cars.reduce((d, v) => (v.updatedAt > d ? v.updatedAt : d), cars[0].updatedAt) : undefined);
  const newest = latest(vehicles);
  const behind = (t: { make: string; family: string | null }) => vehicles.filter((v) => v.make === t.make && (!t.family || modelFamily(v.make, v.model) === t.family));

  return [
    { url: `${base}/`, lastModified: newest, changeFrequency: "daily", priority: 1 },
    { url: `${base}/vehicles`, lastModified: newest, changeFrequency: "daily", priority: 1 },
    { url: `${base}/hummer-bus`, lastModified: latest(vehicles.filter((v) => /hum+er/i.test(v.model))), changeFrequency: "daily", priority: 0.9 },
    ...["/drive-plan", "/find", "/check", "/sell", "/partners", "/fleet", "/about", "/contact"].map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${base}/privacy`, changeFrequency: "yearly" as const, priority: 0.2 },
    ...INVENTORY_SHORTCUTS.filter((s) => s.href !== "/hummer-bus").map((s) => ({ url: `${base}${s.href}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...terms
      .filter((t) => t.inStock > 0 && termHref(t.slug) === `/buy/${t.slug}` && !onlyModelOf(t, terms))
      .map((t) => ({ url: `${base}${termHref(t.slug)}`, lastModified: latest(behind(t)), changeFrequency: "daily" as const, priority: t.family ? 0.8 : 0.7 })),
    { url: `${base}/blog`, lastModified: posts[0]?.publishedAt, changeFrequency: "weekly" as const, priority: 0.7 },
    ...posts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: p.publishedAt,
      changeFrequency: "monthly" as const,
      priority: p.isFeatured ? 0.8 : 0.6,
      images: p.coverImageUrl ? [masterSource(p.coverImageUrl, { marked: false })] : undefined,
    })),
    { url: `${base}/ask`, lastModified: answers.reduce((d, a) => (a.updatedAt > d ? a.updatedAt : d), new Date(0)), changeFrequency: "weekly" as const, priority: 0.7 },
    ...answers.map((a) => ({ url: `${base}/ask/${a.slug}`, lastModified: a.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${base}/compare`, lastModified: newest, changeFrequency: "daily" as const, priority: 0.6 },
    ...pairs.map((p) => ({ url: `${base}${p.path}`, lastModified: latest(vehicles.filter((v) => p.slugs.includes(v.slug))), changeFrequency: "weekly" as const, priority: 0.5 })),
    ...vehicles.map((v) => ({
      url: `${base}/vehicles/${v.slug}`,
      lastModified: v.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      // The large copy the site itself shows, logo and all: what a search engine's image index should hold.
      images: v.photos.map((url) => masterSource(url)),
    })),
  ];
}
