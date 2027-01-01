import type { Metadata } from "next";

export const SITE_URL = "https://nihanfr.com";
export const SITE_NAME = "NIHAN";

export const DEFAULT_TITLE =
  "NIHAN – AI Car Aroma Diffuser & Car Fragrance in Bangladesh";
export const DEFAULT_DESCRIPTION =
  "Shop NIHAN AI car aroma diffusers, fragrance refills & accessories in Bangladesh with cash on delivery. Premium, long-lasting scent for every drive.";

const DEFAULT_IMAGE_PATH = "/logo.PNG";

/**
 * Absolute URL for a site path. Page paths get a trailing slash to match
 * `trailingSlash: true` in next.config; file paths (e.g. /sitemap.xml,
 * /logo.PNG) are left untouched. Already-absolute URLs pass through.
 */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;

  const queryIndex = path.indexOf("?");
  const rawPath = queryIndex === -1 ? path : path.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : path.slice(queryIndex + 1);
  let pathname = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  pathname = pathname.replace(/\/{2,}/g, "/");

  const lastSegment = pathname.split("/").filter(Boolean).pop() ?? "";
  const isFile = /\.[a-z0-9]+$/i.test(lastSegment);
  if (!isFile && !pathname.endsWith("/")) pathname += "/";

  return `${SITE_URL}${pathname}${query ? `?${query}` : ""}`;
}

export function slugifyCategory(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // combining diacritical marks
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function categoryPath(category: { id: number; name: string }): string {
  const slug = slugifyCategory(category.name) || String(category.id);
  return `/collections/${slug}/`;
}

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: absoluteUrl("/"),
  logo: absoluteUrl(DEFAULT_IMAGE_PATH),
} as const;

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: absoluteUrl("/"),
  inLanguage: "en-BD",
  publisher: {
    "@type": "Organization",
    name: SITE_NAME,
    url: absoluteUrl("/"),
  },
} as const;

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs: readonly (readonly [string, string])[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
}

export function pageMetadata(opts: {
  title: string;
  description?: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
}): Metadata {
  const description = opts.description?.trim() || DEFAULT_DESCRIPTION;
  const url = absoluteUrl(opts.path);
  const image = opts.image ? absoluteUrl(opts.image) : absoluteUrl(DEFAULT_IMAGE_PATH);

  return {
    metadataBase: new URL(SITE_URL),
    title: opts.title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: opts.title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_BD",
      type: opts.type ?? "website",
      images: [{ url: image, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

const HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function stripHtml(
  html: string | null | undefined,
  max?: number,
): string {
  if (!html) return "";

  const text = html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6])>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10)),
    )
    .replace(/&([a-z]+);/gi, (match, name: string) =>
      HTML_ENTITIES[name.toLowerCase()] ?? match,
    )
    .replace(/\s+/g, " ")
    .trim();

  if (!max || text.length <= max) return text;
  if (max <= 1) return text.slice(0, max);

  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const truncated = (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut)
    .replace(/[\s,;:.-]+$/, "");
  return `${truncated}…`;
}
