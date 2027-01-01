import type { Metadata } from "next";
import { ProductGrid } from "../catalog";
import { pageMetadata } from "../seo";
import { StorefrontPage } from "../storefront-page";

// Landing alias for the Accessories category (the collection itself lives
// at /collections/accessories/); this page keeps its own canonical.
export const metadata: Metadata = pageMetadata({
  title: "Accessories – NIHAN",
  description: "Explore the NIHAN AI Car Aroma Diffuser.",
  path: "/accessories/",
});

export default function AccessoriesPage({ searchParams }: PageProps<"/accessories">) {
  return (
    <StorefrontPage>
      <section aria-labelledby="accessories-title">
        <div className="wrap">
          <div className="head">
            <h1 className="category-title" id="accessories-title">Accessories</h1>
          </div>
          <ProductGrid category="accessories" searchParams={searchParams} />
        </div>
      </section>
    </StorefrontPage>
  );
}
