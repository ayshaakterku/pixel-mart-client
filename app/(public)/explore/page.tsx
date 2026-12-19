import { AlertTriangle, PackageSearch, SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ExploreFilters } from "@/components/store/explore-filters";
import { ProductCard } from "@/components/store/product-card";
import { SearchForm } from "@/components/store/search-form";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { StorePagination } from "@/components/store/store-pagination";
import { Button } from "@/components/ui/button";
import {
  EXPLORE_PAGE_SIZE,
  exploreHref,
  hasActiveExploreFilters,
  parseExploreParams,
} from "@/lib/explore-query";
import { getPublicCategories, getPublicProducts } from "@/lib/public-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Products",
  description:
    "Search and filter approved website templates, UI kits, source code, illustrations, e-books and presentation decks from independent PixelMart creators.",
};

type ExplorePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const rawParams = await searchParams;
  const filters = parseExploreParams(rawParams);

  const [categoriesResult, productsResult] = await Promise.allSettled([
    getPublicCategories(),
    getPublicProducts({
      q: filters.q || undefined,
      category: filters.category || undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      rating: filters.rating || undefined,
      fileType: filters.fileType || undefined,
      sort: filters.sort,
      page: filters.page,
      limit: EXPLORE_PAGE_SIZE,
    }),
  ]);

  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const products = productsResult.status === "fulfilled" ? productsResult.value : null;
  const loadError =
    productsResult.status === "rejected"
      ? productsResult.reason instanceof Error
        ? productsResult.reason.message
        : "Products could not be loaded right now."
      : null;

  const active = hasActiveExploreFilters(filters);
  const facetKey = [
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.rating,
    filters.fileType,
    filters.sort,
  ].join("|");
  const currentHref = exploreHref(filters);
  const meta = products?.meta;
  const items = products?.items ?? [];
  const rangeStart = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const rangeEnd = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="paper-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <div className="container-page relative py-12 md:py-16">
          <p className="eyebrow">Explore products</p>
          <h1 className="display-title mt-3 max-w-3xl">
            Find the right asset, filtered the way you work.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Every product here is approved and ready to download. Search by name, description,
            tag or creator, then combine category, price, rating and file type filters.
          </p>
          <div className="mt-6 max-w-2xl">
            <SearchForm
              key={`search-${currentHref}`}
              id="explore-search"
              defaultValue={filters.q}
              placeholder="Search products, tags, software or creators..."
              ariaLabel="Search approved products"
              hiddenFields={{
                category: filters.category,
                minPrice: filters.minPrice,
                maxPrice: filters.maxPrice,
                rating: filters.rating,
                fileType: filters.fileType,
                sort: filters.sort === "newest" ? "" : filters.sort,
              }}
            />
          </div>
        </div>
      </section>

      <section className="container-page space-y-6 py-10 md:py-14">
        {loadError || !products ? (
          <div
            role="alert"
            className="surface-card flex flex-col items-start justify-between gap-4 border-destructive/30 bg-destructive/5 p-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <AlertTriangle aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="font-semibold text-foreground">We couldn&apos;t load the catalogue.</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {loadError ?? "Please try again in a moment."}
                </p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm">
              <a href={currentHref}>Try again</a>
            </Button>
          </div>
        ) : (
          <>
            <ExploreFilters
              key={facetKey}
              filters={filters}
              categories={categories}
              total={products.meta.total}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {products.meta.total > 0 ? (
                  <>
                    Showing{" "}
                    <span className="font-medium text-foreground">
                      {rangeStart}&ndash;{rangeEnd}
                    </span>{" "}
                    of <span className="font-medium text-foreground">{products.meta.total}</span>{" "}
                    approved {products.meta.total === 1 ? "product" : "products"}
                    {filters.q ? (
                      <>
                        {" "}
                        for <span className="font-medium text-foreground">&ldquo;{filters.q}&rdquo;</span>
                      </>
                    ) : null}
                  </>
                ) : (
                  "No approved products match these filters."
                )}
              </p>
              {filters.q ? (
                <Link
                  href={exploreHref({ ...filters, q: "", page: 1 })}
                  className="text-sm font-medium text-brand underline-offset-4 hover:underline"
                >
                  Clear search
                </Link>
              ) : null}
            </div>

            {items.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : products.meta.total > 0 ? (
              <StoreEmptyState
                icon={PackageSearch}
                title="This page is out of range"
                description="There are matching products, but not on this page. Jump back to the first page to keep browsing."
                action={
                  <Button asChild>
                    <Link href={exploreHref({ ...filters, page: 1 })}>Go to first page</Link>
                  </Button>
                }
              />
            ) : (
              <StoreEmptyState
                icon={active ? SearchX : PackageSearch}
                title={active ? "No products match your search" : "No approved products yet"}
                description={
                  active
                    ? "Try a broader keyword, remove a filter, or reset everything to see all approved products."
                    : "Once sellers publish products and an admin approves them, they will appear here."
                }
                action={
                  active ? (
                    <Button asChild>
                      <Link href="/explore">Clear search and filters</Link>
                    </Button>
                  ) : (
                    <Button asChild variant="outline">
                      <Link href="/become-seller">Become a seller</Link>
                    </Button>
                  )
                }
              />
            )}

            <StorePagination meta={products.meta} filters={filters} />
          </>
        )}
      </section>
    </>
  );
}
