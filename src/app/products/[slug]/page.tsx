import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatPrice, getProduct, getStorefrontSettings, type StorefrontProduct } from "../../catalog-api";
import { absoluteUrl, breadcrumbSchema, pageMetadata, stripHtml } from "../../seo";
import { ProductDescription } from "./product-description";
import { ProductGallery } from "./product-gallery";
import { ProductReviews } from "./product-reviews";
import { StorefrontPage } from "../../storefront-page";
import { ProductPixel } from "./product-pixel";

function productPath(slug: string) {
  return `/products/${encodeURIComponent(slug)}/`;
}

// Lowest price a buyer can actually pay right now; falls back to the
// lowest variant price when everything is out of stock.
function offerPriceCents(product: StorefrontProduct) {
  const inStock = product.variants.filter(variant => variant.in_stock);
  const pool = inStock.length ? inStock : product.variants;
  return pool.length ? Math.min(...pool.map(variant => variant.price_cents)) : null;
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug).catch(() => undefined);
  if (product === undefined) {
    return {
      ...pageMetadata({ title: "Product | NIHAN", path: productPath(slug) }),
      robots: { index: false, follow: true },
    };
  }
  if (!product) notFound();
  const title = stripHtml(product.meta_title) || `${product.name} | NIHAN`;
  const description = stripHtml(product.meta_description, 160)
    || stripHtml(product.short_description, 160)
    || stripHtml(product.description, 160)
    || undefined;
  const image = product.images[0] || product.variants.flatMap(variant => variant.images)[0];
  const priceCents = offerPriceCents(product);
  return {
    ...pageMetadata({ title, description, path: productPath(slug), image: image?.url, type: "website" }),
    // Next renders `other` as <meta name="...">; og:type "product" is not
    // in Next's OpenGraph types, so the price pair rides along here.
    ...(priceCents !== null && {
      other: {
        "product:price:amount": (priceCents / 100).toFixed(2),
        "product:price:currency": "BDT",
      },
    }),
  };
}

function productSchema(product: StorefrontProduct, slug: string) {
  const description = stripHtml(product.description) || stripHtml(product.short_description);
  const images = [...new Set([
    ...product.images.map(photo => photo.url),
    ...product.variants.flatMap(variant => variant.images.map(photo => photo.url)),
  ])];
  const priceCents = offerPriceCents(product);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(description && { description }),
    ...(images.length && { image: images }),
    // No sku: the storefront API exposes no SKU field, and variant labels
    // (often "SKU-...") are not a product SKU to publish.
    brand: { "@type": "Brand", name: "NIHAN" },
    ...(priceCents !== null && {
      offers: {
        "@type": "Offer",
        url: absoluteUrl(productPath(slug)),
        priceCurrency: "BDT",
        price: (priceCents / 100).toFixed(2),
        availability: product.variants.some(variant => variant.in_stock)
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
    }),
  };
}

async function ProductDetails({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug).catch(() => undefined);
  if (product === undefined) return <p role="status">Product details are temporarily unavailable.</p>;
  if (!product) notFound();

  const settings = await getStorefrontSettings().catch(() => null);
  const schemas = [
    productSchema(product, slug),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/products/" },
      { name: product.name, path: productPath(slug) },
    ]),
  ];
  return <>
    {schemas.map((schema, index) => (
      <script key={index} type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    ))}
    <ProductPixel key={slug} pixelId={settings?.meta_pixel_id || null} slug={slug} name={product.name} />
    <ProductGallery
      product={product}
      shortDescription={product.short_description ? <ProductDescription value={product.short_description} /> : null}
      prices={product.variants.map(variant => formatPrice(variant.price_cents))}
    />
    {product.description && <section className="product-description-section" aria-labelledby="product-description-heading">
      <div className="product-description-title">
        <h2 id="product-description-heading">Description</h2>
        <span className="product-description-accent" aria-hidden="true" />
      </div>
      <div className="product-description-body">
        <ProductDescription value={product.description} />
      </div>
    </section>}
    <ProductReviews key={slug} slug={slug} />
  </>;
}

export default function ProductPage(props: PageProps<"/products/[slug]">) {
  return (
    <StorefrontPage>
      <section className="wrap">
        <Link className="link" href="/products/">All products</Link>
        <Suspense fallback={<p role="status">Loading product…</p>}>
          <ProductDetails {...props} />
        </Suspense>
      </section>
    </StorefrontPage>
  );
}
