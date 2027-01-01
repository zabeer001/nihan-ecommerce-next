import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScentGrid } from "../../scent-grid";
import { ProductGrid } from "../../catalog";
import { getCategories, type CatalogCategory } from "../../catalog-api";
import { breadcrumbSchema, categoryPath, pageMetadata, slugifyCategory, stripHtml } from "../../seo";
import { StorefrontPage } from "../../storefront-page";

function findCategory(categories: CatalogCategory[], slug: string) {
  // categoryPath falls back to the numeric id when a name slugifies to "".
  return categories.find(category => (slugifyCategory(category.name) || String(category.id)) === slug);
}

function categoryDescription(category: CatalogCategory) {
  const fromCards = category.content_cards?.map(card => card.description).filter(Boolean).join(" ");
  const fromUsage = category.usage_guide?.steps.map(step => step.description).filter(Boolean).join(" ");
  return stripHtml(fromCards || fromUsage, 160) || `Browse the ${category.name} collection at NIHAN.`;
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories().catch(() => null);
  if (!categories) {
    return {
      ...pageMetadata({ title: "Collection | NIHAN", path: `/collections/${encodeURIComponent(slug)}/` }),
      robots: { index: false, follow: true },
    };
  }
  const category = findCategory(categories, slug);
  if (!category) notFound();
  return pageMetadata({
    title: `${category.name} | NIHAN`,
    description: categoryDescription(category),
    path: categoryPath(category),
  });
}

async function Collection({ params, searchParams }: PageProps<"/collections/[slug]">) {
  const [{ slug }, query, categories] = await Promise.all([
    params,
    searchParams,
    getCategories().catch(() => null),
  ]);
  if (!categories) return <p role="status">This collection is temporarily unavailable.</p>;
  const category = findCategory(categories, slug);
  if (!category) notFound();

  const search = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const searchQuery = search ? { q: search } : {};
  const breadcrumb = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Shop", path: "/products/" },
    { name: category.name, path: categoryPath(category) },
  ]);

  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <div className="head">
        <h1 className="category-title">{category.name}</h1>
        {search && <p>Products matching “{search}”</p>}
      </div>
      {!!categories.length && (
        <nav className="catalog-filters" aria-label="Product categories">
          <Link href={{ pathname: "/products/", query: searchQuery }}>All products</Link>
          {categories.map((item: CatalogCategory) => (
            <Link key={item.id} href={{ pathname: categoryPath(item), query: searchQuery }}
              aria-current={item.id === category.id ? "page" : undefined}>{item.name}</Link>
          ))}
        </nav>
      )}
      <ScentGrid cards={category.content_cards} />
      <ProductGrid category={category.id} search={search} searchParams={searchParams} />
    </>
  );
}

export default function CollectionPage(props: PageProps<"/collections/[slug]">) {
  return (
    <StorefrontPage>
      <section className="wrap">
        <Suspense fallback={<p role="status">Loading collection…</p>}>
          <Collection {...props} />
        </Suspense>
      </section>
    </StorefrontPage>
  );
}
