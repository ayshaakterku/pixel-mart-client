import { Scale } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CompareView } from "@/components/store/compare-view";
import { RetryButton } from "@/components/store/retry-button";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { Button } from "@/components/ui/button";
import { parseCompareIds } from "@/lib/compare-query";
import {
  getPublicProductsCompare,
  type PublicProductComparison,
} from "@/lib/public-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare products",
  description:
    "Compare up to three approved PixelMart digital products side by side — price, category, file type, rating, size and more.",
};

type ComparePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const rawParams = await searchParams;
  const ids = parseCompareIds(rawParams.ids);

  let comparison: PublicProductComparison | null = null;
  let loadError: string | null = null;

  if (ids.length > 0) {
    try {
      comparison = await getPublicProductsCompare(ids);
    } catch (error) {
      loadError =
        error instanceof Error ? error.message : "The comparison could not be loaded.";
    }
  }

  return (
    <div className="pb-16 md:pb-24">
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="paper-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <div className="container-page relative py-12 md:py-16">
          <p className="eyebrow">Side by side</p>
          <h1 className="display-title mt-3 max-w-3xl">
            Compare products before you buy.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Line up to three approved products and check price, category, file type,
            rating, file size and what other buyers think — all from live marketplace data.
          </p>
        </div>
      </section>

      <section className="container-page py-10 md:py-14">
        {ids.length === 0 ? (
          <StoreEmptyState
            icon={Scale}
            title="Nothing to compare yet"
            description="Use the compare button on any approved product card or details page to add up to three products, then return here to see them side by side."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild>
                  <Link href="/explore">Explore products</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/">Back to home</Link>
                </Button>
              </div>
            }
          />
        ) : loadError || !comparison ? (
          <div
            role="alert"
            className="surface-card flex flex-col items-start justify-between gap-4 border-destructive/30 bg-destructive/5 p-6 sm:flex-row sm:items-center"
          >
            <div>
              <h2 className="font-semibold text-foreground">
                We couldn&apos;t load the comparison.
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {loadError ?? "Please try again in a moment."}
              </p>
            </div>
            <RetryButton />
          </div>
        ) : (
          <CompareView
            key={comparison.items.map((product) => product.id).join(",") || "empty"}
            items={comparison.items}
            missingIds={comparison.missingIds}
          />
        )}
      </section>
    </div>
  );
}
