"use client";

import { Filter, Loader2, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PRODUCT_FILE_TYPES,
  PRODUCT_SORT_LABELS,
  PRODUCT_SORTS,
  type Category,
  type ProductSort,
} from "@/lib/catalog";
import {
  exploreHref,
  hasActiveFacetFilters,
  type ExploreFilters as ExploreFilterValues,
} from "@/lib/explore-query";

type ExploreFiltersProps = {
  filters: ExploreFilterValues;
  categories: Category[];
  total: number;
};

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

const PRICE_PATTERN = /^\d{1,6}(?:\.\d{1,2})?$/;

export function ExploreFilters({ filters, categories, total }: ExploreFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState({
    category: filters.category,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    rating: filters.rating,
    fileType: filters.fileType,
    sort: filters.sort,
  });
  const [error, setError] = useState<string | null>(null);

  function navigate(next: typeof values) {
    const minPrice = next.minPrice.trim();
    const maxPrice = next.maxPrice.trim();
    if (minPrice && !PRICE_PATTERN.test(minPrice)) {
      setError("Minimum price should be a valid amount, for example 19.99.");
      return;
    }
    if (maxPrice && !PRICE_PATTERN.test(maxPrice)) {
      setError("Maximum price should be a valid amount, for example 99.00.");
      return;
    }
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      setError("Minimum price cannot be greater than maximum price.");
      return;
    }
    setError(null);
    const nextFilters: ExploreFilterValues = {
      ...filters,
      ...next,
      minPrice,
      maxPrice,
      page: 1,
    };
    startTransition(() => {
      router.push(exploreHref(nextFilters), { scroll: false });
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(values);
  }

  function handleSortChange(sort: ProductSort) {
    const next = { ...values, sort };
    setValues(next);
    navigate(next);
  }

  function handleReset() {
    setError(null);
    startTransition(() => {
      router.push("/explore", { scroll: false });
    });
  }

  const active = hasActiveFacetFilters({ ...filters, ...values, page: 1 });
  const resultLabel = `${total} approved product${total === 1 ? "" : "s"}`;

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Filter and sort products"
      className="surface-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal aria-hidden="true" className="size-4 text-brand" />
          Refine results
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {isPending ? "Updating..." : resultLabel}
          </span>
        </div>
        {active || filters.q ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isPending}
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Reset all
          </Button>
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="space-y-1.5 lg:col-span-3">
          <Label htmlFor="explore-category">Category</Label>
          <select
            id="explore-category"
            value={values.category}
            onChange={(event) => setValues({ ...values, category: event.target.value })}
            className={selectClass}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 lg:col-span-2">
          <Label htmlFor="explore-min-price">Min price ($)</Label>
          <Input
            id="explore-min-price"
            inputMode="decimal"
            placeholder="0.00"
            value={values.minPrice}
            onChange={(event) => setValues({ ...values, minPrice: event.target.value })}
            aria-invalid={error?.startsWith("Minimum") ? "true" : undefined}
          />
        </div>

        <div className="space-y-1.5 lg:col-span-2">
          <Label htmlFor="explore-max-price">Max price ($)</Label>
          <Input
            id="explore-max-price"
            inputMode="decimal"
            placeholder="Any"
            value={values.maxPrice}
            onChange={(event) => setValues({ ...values, maxPrice: event.target.value })}
            aria-invalid={error?.startsWith("Maximum") || error?.includes("greater") ? "true" : undefined}
          />
        </div>

        <div className="space-y-1.5 lg:col-span-2">
          <Label htmlFor="explore-rating">Rating</Label>
          <select
            id="explore-rating"
            value={values.rating}
            onChange={(event) => setValues({ ...values, rating: event.target.value })}
            className={selectClass}
          >
            <option value="">Any rating</option>
            <option value="4.5">4.5 &amp; up</option>
            <option value="4">4.0 &amp; up</option>
            <option value="3">3.0 &amp; up</option>
            <option value="2">2.0 &amp; up</option>
            <option value="1">1.0 &amp; up</option>
          </select>
        </div>

        <div className="space-y-1.5 lg:col-span-3">
          <Label htmlFor="explore-file-type">File type</Label>
          <select
            id="explore-file-type"
            value={values.fileType}
            onChange={(event) => setValues({ ...values, fileType: event.target.value })}
            className={selectClass}
          >
            <option value="">Any file type</option>
            {PRODUCT_FILE_TYPES.map((fileType) => (
              <option key={fileType} value={fileType}>
                {fileType.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full space-y-1.5 sm:max-w-xs">
          <Label htmlFor="explore-sort">Sort by</Label>
          <select
            id="explore-sort"
            value={values.sort}
            onChange={(event) => handleSortChange(event.target.value as ProductSort)}
            className={selectClass}
          >
            {PRODUCT_SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {PRODUCT_SORT_LABELS[sort]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={isPending} className="min-w-28">
            {isPending ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Filter aria-hidden="true" className="size-4" />
            )}
            {isPending ? "Updating..." : "Apply filters"}
          </Button>
        </div>
      </div>
    </form>
  );
}
