import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { exploreHref, type ExploreFilters } from "@/lib/explore-query";
import type { PaginationMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

type StorePaginationProps = {
  meta: PaginationMeta;
  filters: ExploreFilters;
  className?: string;
};

type PageEntry = number | "ellipsis-left" | "ellipsis-right";

function buildPageEntries(current: number, total: number): PageEntry[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }
  const sorted = Array.from(pages)
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const entries: PageEntry[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (previous && page - previous > 1) {
      entries.push(previous === 1 ? "ellipsis-right" : "ellipsis-left");
    }
    entries.push(page);
    previous = page;
  }
  return entries;
}

export function StorePagination({ meta, filters, className }: StorePaginationProps) {
  if (meta.totalPages <= 1) return null;
  const current = Math.min(Math.max(meta.page, 1), meta.totalPages);
  const entries = buildPageEntries(current, meta.totalPages);

  return (
    <nav
      aria-label="Product pagination"
      className={cn("flex flex-wrap items-center justify-between gap-4 pt-2", className)}
    >
      <p className="text-sm text-muted-foreground">
        Page <span className="font-medium text-foreground">{current}</span> of{" "}
        <span className="font-medium text-foreground">{meta.totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {current > 1 ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={exploreHref({ ...filters, page: current - 1 })} rel="prev">
              <ChevronLeft aria-hidden="true" className="size-4" />
              Previous
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            <ChevronLeft aria-hidden="true" className="size-4" />
            Previous
          </Button>
        )}

        <div className="hidden items-center gap-1 sm:flex">
          {entries.map((entry) => {
            if (typeof entry !== "number") {
              return (
                <span key={entry} className="px-1.5 text-sm text-muted-foreground" aria-hidden="true">
                  &hellip;
                </span>
              );
            }
            const active = entry === current;
            return (
              <Button
                key={entry}
                variant={active ? "default" : "ghost"}
                size="icon-sm"
                asChild={!active}
                aria-current={active ? "page" : undefined}
                aria-label={`Page ${entry}`}
              >
                {active ? <span>{entry}</span> : <Link href={exploreHref({ ...filters, page: entry })}>{entry}</Link>}
              </Button>
            );
          })}
        </div>

        {current < meta.totalPages ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={exploreHref({ ...filters, page: current + 1 })} rel="next">
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Next
            <ChevronRight aria-hidden="true" className="size-4" />
          </Button>
        )}
      </div>
    </nav>
  );
}
