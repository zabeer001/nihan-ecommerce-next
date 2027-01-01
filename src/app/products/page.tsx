import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "../catalog";
import { getCategories, type CatalogCategory } from "../catalog-api";
import { breadcrumbSchema, categoryPath, pageMetadata } from "../seo";
import { StorefrontPage } from "../storefront-page";

const SHOP_TITLE = "Shop | NIHAN";
const SHOP_DESCRIPTION = "Browse all NIHAN products — car fragrance, refills and accessories.";

type ShopParams = { category?: string | string[]; q?: string | string[]; page?: string | string[] };

function searchTerm(params: ShopParams) {
  return typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
}

// Legacy ?category=<id> URLs permanently move to /collections/<slug>/,
// keeping the search term and pagination state.
function redirectToCategory(category: CatalogCategory, params: ShopParams): never {
  const query = new URLSearchParams();
  const search = searchTerm(params);
  if (search) query.set("q", search);
  const page = typeof params.page === "string" ? Number(params.page) : NaN;
  if (Number.isSafeInteger(page) && page > 1) query.set("page", String(page));
  const suffix = query.size ? `?${query}` : "";
  permanentRedirect(`${categoryPath(category)}${suffix}`);
}

async function resolveCategory(params: ShopParams) {
  if (params.category === undefined) return { categories: null };
  const categories = await getCategories().catch(() => null);
  const category = categories?.find(({ id }) => String(id) === params.category);
  if (category) redirectToCategory(category, params);
  return { categories };
}

export async function generateMetadata({ searchParams }: PageProps<"/products">): Promise<Metadata> {
  const params = await searchParams;
  // Throws a 308 for a valid legacy category id before any HTML streams.
  await resolveCategory(params);
  const metadata = pageMetadata({ title: SHOP_TITLE, description: SHOP_DESCRIPTION, path: "/products/" });
  if (searchTerm(params) || params.category !== undefined) {
    // Search results and unknown category ids stay out of the index;
    // the canonical already points at the clean shop URL.
    return { ...metadata, robots: { index: false, follow: true } };
  }
  return metadata;
}

async function Shop({ searchParams }: PageProps<"/products">) {
  const params = await searchParams;
  const { categories } = await resolveCategory(params);
  const search = searchTerm(params);
  const searchQuery = search ? { q: search } : {};
  const allCategories = categories ?? await getCategories().catch(() => null);
  const breadcrumb = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Shop", path: "/products/" },
  ]);

  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <div className="head">
        <h1 className="category-title">{search ? "Search results" : "Shop"}</h1>
        {search && <p>Products matching “{search}”</p>}
      </div>
      {!!allCategories?.length && (
        <nav className="catalog-filters" aria-label="Product categories">
          <Link href={{ pathname: "/products/", query: searchQuery }} aria-current={params.category === undefined ? "page" : undefined}>All products</Link>
          {allCategories.map(item => (
            <Link key={item.id} href={{ pathname: categoryPath(item), query: searchQuery }}>{item.name}</Link>
          ))}
        </nav>
      )}
      {params.category !== undefined ? (
        <p role="status">{allCategories ? "This category is unavailable." : "Categories are temporarily unavailable."}</p>
      ) : (
        <ProductGrid search={search} searchParams={searchParams} />
      )}
    </>
  );
}

export default function ProductsPage(props: PageProps<"/products">) {
  return (
    <StorefrontPage>
      <section className="wrap">
        <Suspense fallback={<p role="status">Loading shop…</p>}>
          <Shop {...props} />
        </Suspense>
      </section>
    </StorefrontPage>
  );
}
