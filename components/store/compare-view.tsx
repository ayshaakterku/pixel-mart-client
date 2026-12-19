"use client";

import { ArrowRight, Scale, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { StarRating } from "@/components/store/star-rating";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { WishlistButton } from "@/components/store/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  formatFileSize,
  formatMoney,
  type PublicProduct,
} from "@/lib/catalog";
import { removeFromCompare } from "@/lib/compare";
import { compareHref } from "@/lib/compare-query";

type CompareViewProps = {
  /** Approved products in the requested order (1-3). */
  items: PublicProduct[];
  /** Requested ids that were missing or no longer approved. */
  missingIds: string[];
};

type CompareRowDefinition = {
  label: string;
  value: (product: PublicProduct) => ReactNode;
};

const COMPARE_ROWS: CompareRowDefinition[] = [
  {
    label: "Price",
    value: (product) => {
      const effective = product.discountPrice ?? product.price;
      const hasDiscount =
        product.discountPrice !== null && product.discountPrice < product.price;

      return (
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-xl font-semibold tracking-tight text-foreground">
            {formatMoney(effective)}
          </span>
          {hasDiscount ? (
            <>
              <span className="text-sm text-muted-foreground line-through">
                {formatMoney(product.price)}
              </span>
              <Badge variant="brand">
                Save {formatMoney(product.price - product.discountPrice!)}
              </Badge>
            </>
          ) : null}
        </div>
      );
    },
  },
  {
    label: "Category",
    value: (product) =>
      product.category ? (
        <Link
          href={`/explore?category=${encodeURIComponent(product.category.slug)}`}
          className="font-medium text-brand underline-offset-4 hover:underline"
        >
          {product.category.name}
        </Link>
      ) : (
        <span className="text-muted-foreground">Digital asset</span>
      ),
  },
  {
    label: "File type",
    value: (product) => (
      <span className="font-semibold text-foreground uppercase">
        {product.fileType}
      </span>
    ),
  },
  {
    label: "File size",
    value: (product) => formatFileSize(product.fileSize),
  },
  {
    label: "Rating",
    value: (product) => (
      <div className="space-y-1">
        <StarRating rating={product.ratingAvg} count={product.ratingCount} showValue />
        <p className="text-xs text-muted-foreground">
          {product.ratingCount > 0
            ? `${product.ratingCount} verified ${
                product.ratingCount === 1 ? "review" : "reviews"
              }`
            : "No reviews yet"}
        </p>
      </div>
    ),
  },
  {
    label: "Total sales",
    value: (product) => (
      <span>
        {product.totalSales} {product.totalSales === 1 ? "sale" : "sales"}
      </span>
    ),
  },
  {
    label: "Last updated",
    value: (product) => formatDate(product.updatedAt),
  },
  {
    label: "Tags",
    value: (product) =>
      product.tags.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {product.tags.slice(0, 6).map((tag) => (
            <li key={tag}>
              <Link
                href={`/explore?q=${encodeURIComponent(tag)}`}
                className="inline-flex rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
              >
                #{tag}
              </Link>
            </li>
          ))}
          {product.tags.length > 6 ? (
            <li className="inline-flex items-center px-1 text-xs text-muted-foreground">
              +{product.tags.length - 6} more
            </li>
          ) : null}
        </ul>
      ) : (
        <span className="text-muted-foreground">No tags</span>
      ),
  },
  {
    label: "Short description",
    value: (product) => (
      <p className="max-w-md text-sm leading-6 text-muted-foreground">
        {product.shortDescription}
      </p>
    ),
  },
  {
    label: "Description",
    value: (product) => (
      <p className="line-clamp-5 max-w-md text-sm leading-6 whitespace-pre-line text-muted-foreground">
        {product.description}
      </p>
    ),
  },
];

/**
 * Side-by-side comparison for approved products. Uses a real table on wide
 * screens and stacked comparison cards on small screens.
 */
export function CompareView({ items, missingIds }: CompareViewProps) {
  const router = useRouter();
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const missingKey = missingIds.join(",");

  // Prune ids that are no longer approved from the local comparison tray.
  useEffect(() => {
    if (!missingKey) return;
    for (const id of missingKey.split(",")) {
      if (id) removeFromCompare(id);
    }
  }, [missingKey]);

  const visibleItems = items.filter((item) => !removedIds.includes(item.id));

  function handleRemove(product: PublicProduct) {
    removeFromCompare(product.id);
    setRemovedIds((previous) =>
      previous.includes(product.id) ? previous : [...previous, product.id],
    );
    const remainingIds = visibleItems
      .filter((item) => item.id !== product.id)
      .map((item) => item.id);
    router.replace(compareHref(remainingIds), { scroll: false });
    toast.success(`${product.name} removed from comparison.`);
  }

  function renderProductActions(product: PublicProduct) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Button asChild size="sm" variant="outline" className="min-w-0 flex-1">
          <Link href={`/product/${product.slug}`}>
            View details
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </Button>
        <WishlistButton productId={product.id} productName={product.name} />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Remove ${product.name} from comparison`}
          title="Remove from comparison"
          onClick={() => handleRemove(product)}
          className="shrink-0 hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {missingIds.length > 0 ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-foreground"
        >
          <Scale aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-foreground" />
          <p>
            {missingIds.length === 1
              ? "One selected product is no longer available and was skipped."
              : `${missingIds.length} selected products are no longer available and were skipped.`}{" "}
            Only approved products can be compared.
          </p>
        </div>
      ) : null}

      {visibleItems.length === 0 ? (
        <StoreEmptyState
          icon={Scale}
          title="Nothing to compare yet"
          description="These products are no longer available to compare, or none were selected. Add up to three approved products using the compare button on any product card or details page."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/explore">
                  Explore products
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/">Back to home</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <>
          {visibleItems.length === 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
              <p>
                You&apos;ve selected one product. Add another approved product to compare
                them side by side.
              </p>
              <Link
                href="/explore"
                className="font-medium text-brand underline-offset-4 hover:underline"
              >
                Explore products
              </Link>
            </div>
          ) : null}

          {/* Wide screens: true side-by-side table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-paper lg:block">
            <table className="w-full table-fixed border-collapse text-left align-top">
              <caption className="sr-only">
                Comparison of {visibleItems.length} approved PixelMart{" "}
                {visibleItems.length === 1 ? "product" : "products"}
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="w-36 border-r border-b border-border bg-background/60 p-4 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase"
                  >
                    Product
                  </th>
                  {visibleItems.map((product) => (
                    <th
                      key={product.id}
                      scope="col"
                      className="border-b border-border p-4 align-top font-normal not-last:border-r"
                    >
                      <div className="space-y-3">
                        <Link
                          href={`/product/${product.slug}`}
                          className="group block overflow-hidden rounded-xl border border-border bg-muted"
                        >
                          <span className="relative block aspect-[16/10] overflow-hidden">
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              fill
                              unoptimized
                              sizes="(min-width: 1024px) 300px, 100vw"
                              className="object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                            />
                          </span>
                        </Link>
                        <div>
                          <Link
                            href={`/product/${product.slug}`}
                            className="font-display text-lg leading-snug font-semibold tracking-tight text-foreground underline-offset-4 transition-colors hover:text-brand hover:underline"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-1 text-xs text-muted-foreground">
                            by {product.seller?.name ?? "PixelMart Creator"}
                          </p>
                        </div>
                        {renderProductActions(product)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label} className="align-top">
                    <th
                      scope="row"
                      className="w-36 border-r border-b border-border bg-background/60 p-4 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase"
                    >
                      {row.label}
                    </th>
                    {visibleItems.map((product) => (
                      <td
                        key={product.id}
                        className="border-b border-border p-4 text-sm text-foreground not-last:border-r"
                      >
                        {row.value(product)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Small screens: stacked comparison cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {visibleItems.map((product) => (
              <article
                key={product.id}
                className="surface-card flex min-w-0 flex-col overflow-hidden"
              >
                <Link
                  href={`/product/${product.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-muted"
                >
                  <Image
                    src={product.thumbnail}
                    alt={product.name}
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </Link>
                <div className="space-y-4 p-4">
                  <div>
                    <h2 className="font-display text-lg leading-snug font-semibold tracking-tight">
                      <Link
                        href={`/product/${product.slug}`}
                        className="underline-offset-4 hover:text-brand hover:underline"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      by {product.seller?.name ?? "PixelMart Creator"}
                    </p>
                  </div>

                  {renderProductActions(product)}

                  <dl className="divide-y divide-border border-t border-border">
                    {COMPARE_ROWS.map((row) => (
                      <div
                        key={row.label}
                        className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2 py-2.5"
                      >
                        <dt className="pt-0.5 text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 text-sm text-foreground">
                          {row.value(product)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
