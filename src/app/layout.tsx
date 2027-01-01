import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getStorefrontSettings } from "./catalog-api";
import { Footer, Header } from "./storefront";
import "./globals.css";
import { ProductPixel } from "./products/[slug]/product-pixel";
import { PageTracking } from "./ecommerce-tracking";
import { TagManager } from "./tag-manager";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  organizationSchema,
  websiteSchema,
} from "./seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStorefrontSettings().catch(() => null);
  const adminTitle = settings?.meta_title?.trim();
  // Prefer the admin title only when it is a real, keyword-rich title;
  // a short placeholder (e.g. "NIHAN – Car Fragrance") keeps the default.
  const title =
    adminTitle && adminTitle !== DEFAULT_TITLE && adminTitle.length >= 30
      ? adminTitle
      : DEFAULT_TITLE;
  const description = settings?.meta_description?.trim() || DEFAULT_DESCRIPTION;
  const image = absoluteUrl("/logo.PNG");

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: "%s" },
    description,
    applicationName: SITE_NAME,
    alternates: { canonical: absoluteUrl("/") },
    openGraph: {
      title,
      description,
      url: absoluteUrl("/"),
      siteName: SITE_NAME,
      locale: "en_BD",
      type: "website",
      images: [{ url: image, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: settings?.google_site_verification
      ? { google: settings.google_site_verification } : undefined,
  };
}

async function StorefrontPixel() {
  const settings = await getStorefrontSettings().catch(() => null);
  return <><TagManager containerId={settings?.gtm_container_id} /><ProductPixel pixelId={settings?.meta_pixel_id || null} /></>;
}

async function RuntimeMetadata() {
  await connection();
  return null;
}

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const sharedTheme = document.cookie.match(/(?:^|;\\s*)nihan-theme=(light|dark)(?:;|$)/)?.[1];
            const theme = sharedTheme || localStorage.getItem("nihan-theme");
            if (theme === "light" || theme === "dark") {
              document.documentElement.dataset.theme = theme;
              if (!sharedTheme) document.cookie = "nihan-theme=" + theme + "; Path=/; Max-Age=31536000; SameSite=Lax";
            }
          } catch {}
        ` }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationSchema, websiteSchema]).replace(
              /</g,
              "\\u003c",
            ),
          }}
        />
        <Suspense><PageTracking /></Suspense>
        <Suspense><StorefrontPixel /></Suspense>
        <Suspense><RuntimeMetadata /></Suspense>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
