"use client";

import { ArrowRight, Scale, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  clearCompare,
  removeFromCompare,
  useCompareItems,
} from "@/lib/compare";
import { compareHref, MAX_COMPARE_ITEMS } from "@/lib/compare-query";

/**
 * Floating tray showing the products selected for comparison. Hidden on the
 * comparison page itself and while nothing is selected.
 */
export function CompareTray() {
  const pathname = usePathname();
  const items = useCompareItems();

  if (pathname === "/compare" || items.length === 0) return null;

  const canCompare = items.length >= 2;
  const href = compareHref(items.map((item) => item.id));

  function handleRemove(productId: string, name: string) {
    removeFromCompare(productId);
    toast.success(`${name} removed from comparison.`);
  }

  function handleClear() {
    clearCompare();
    toast.success("Comparison cleared.");
  }

  return (
    <aside
      aria-label="Product comparison tray"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-40 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6 sm:justify-end"
    >
      <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-border bg-card/95 p-3.5 shadow-lift backdrop-blur-md sm:w-[28rem]">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Scale aria-hidden="true" className="size-4 text-brand" />
            Compare products
            <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
              {items.length}/{MAX_COMPARE_ITEMS}
            </span>
          </p>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-destructive hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Clear all
          </button>
        </div>

        <ul
          className="mt-3 grid gap-2"
          style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
          aria-label="Selected products"
        >
          {items.map((item) => (
            <li
              key={item.id}
              className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-background/70 p-2"
            >
              <span className="relative block h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                <Image
                  src={item.thumbnail}
                  alt=""
                  fill
                  unoptimized
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <Link
                href={`/product/${item.slug}`}
                className="min-w-0 flex-1 truncate text-xs font-medium text-foreground underline-offset-4 hover:text-brand hover:underline"
                title={item.name}
              >
                {item.name}
              </Link>
              <button
                type="button"
                onClick={() => handleRemove(item.id, item.name)}
                aria-label={`Remove ${item.name} from comparison`}
                title="Remove from comparison"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {canCompare
              ? "Compare price, format, rating and more side by side."
              : "Add one more product to compare side by side."}
          </p>
          {canCompare ? (
            <Button asChild size="sm" variant="brand">
              <Link href={href}>
                Compare now
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          ) : (
            <Button type="button" size="sm" variant="outline" disabled>
              Compare now
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
}
