import type { MetadataRoute } from "next";
import { absoluteUrl } from "./seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/cart/",
        "/checkout/",
        "/my-orders/",
        "/track-order/",
        "/confirmation/",
        "/api/",
        "/sign-in/",
      ],
    },
    // absoluteUrl leaves file paths untouched, so no trailing slash is
    // appended to sitemap.xml despite trailingSlash: true.
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
