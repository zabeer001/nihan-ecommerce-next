import type { MetadataRoute } from "next";
import type { CatalogCategory, CatalogPage } from "./catalog-api";
import { absoluteUrl, categoryPath } from "./seo";

// Fetch the catalog API directly instead of via catalog-api.ts: its helpers
// call connection() from next/server, which is a request-time API and not
// suitable for sitemap generation. Types are reused only (type-only import,
// erased at runtime).
const API_ORIGIN = process.env.NIHAN_CATALOG_API_URL || "http://localhost:97";
const MAX_PRODUCT_PAGES = 50;

async function fetchCatalog<T>(path: string): Promise<T> {
  const response = await fetch(new URL(`/api/storefront/${path}`, API_ORIGIN), {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Catalog request failed: ${path}`);
  return response.json() as Promise<T>;
}

async function categoryEntries(): Promise<MetadataRoute.Sitemap> {
  const { data } = await fetchCatalog<{ data: CatalogCategory[] }>("categories");
  if (!Array.isArray(data)) return [];
  return data
    .filter((category) => category && typeof category.name === "string")
    .map((category) => ({
      url: absoluteUrl(categoryPath(category)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
}

async function productEntries(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  for (let page = 1; page <= MAX_PRODUCT_PAGES; page += 1) {
    const result = await fetchCatalog<CatalogPage>(`products?page=${page}`);
    if (!Array.isArray(result?.data)) break;
    for (const product of result.data) {
      if (product && typeof product.slug === "string" && product.slug) {
        entries.push({
          url: absoluteUrl(`/products/${encodeURIComponent(product.slug)}/`),
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
    }
    if (!result.has_more) break;
  }
  return entries;
}

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
  { url: absoluteUrl("/products/"), changeFrequency: "weekly", priority: 0.9 },
  { url: absoluteUrl("/our-story/"), changeFrequency: "monthly", priority: 0.6 },
  { url: absoluteUrl("/delivery/"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/returns/"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/contact/"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/privacy/"), changeFrequency: "yearly", priority: 0.3 },
  { url: absoluteUrl("/terms/"), changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Each dynamic section falls back independently, so an API failure still
  // yields the static routes (and whichever section did succeed).
  const [categories, products] = await Promise.all([
    categoryEntries().catch(() => [] as MetadataRoute.Sitemap),
    productEntries().catch(() => [] as MetadataRoute.Sitemap),
  ]);

  const byUrl = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of [...STATIC_ROUTES, ...categories, ...products]) {
    if (!byUrl.has(entry.url)) byUrl.set(entry.url, entry);
  }
  return [...byUrl.values()];
}
