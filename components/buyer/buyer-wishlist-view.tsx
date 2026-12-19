"use client";

import { ArrowRight, Heart, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { useAuth } from "@/components/providers/auth-provider";
import { ProductCard } from "@/components/store/product-card";
import { ProductGridSkeleton } from "@/components/store/product-card-skeleton";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import { getMyWishlist, type WishlistData } from "@/lib/wishlist-api";

export function BuyerWishlistView() {
  const { user, setWishlist } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{ key: number; data: WishlistData } | null>(null);
  const [errorState, setErrorState] = useState<{ key: number; message: string } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    const key = reloadKey;

    getMyWishlist()
      .then((data) => {
        if (cancelled) return;
        setResult({ key, data });
        setErrorState(null);
        setWishlist(data.wishlist);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your wishlist."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey, setWishlist]);

  const loading = result?.key !== reloadKey && errorState?.key !== reloadKey;
  const isError = errorState?.key === reloadKey;
  const data = result?.key === reloadKey ? result.data : null;

  // The auth profile is updated whenever a wishlist button toggles, so the
  // grid reacts immediately when a saved product is removed.
  const activeIds = new Set(user?.wishlist ?? data?.wishlist ?? []);
  const items = (data?.items ?? []).filter((product) => activeIds.has(product.id));

  function refresh() {
    setErrorState(null);
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer"
        title="My wishlist"
        description="Approved products you saved for later. Only buyer accounts keep a wishlist, and unavailable products are removed automatically."
        actions={
          <Button variant="outline" asChild>
            <Link href="/explore">
              Explore products
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        }
      />

      {isError ? (
        <div className="surface-card">
          <LoadError
            message={errorState?.message ?? "Could not load your wishlist."}
            onRetry={refresh}
          />
        </div>
      ) : loading || !data ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground" role="status">
            Loading saved products…
          </p>
          <ProductGridSkeleton count={3} />
        </div>
      ) : (
        <section
          aria-labelledby="saved-products-heading"
          className="surface-card overflow-hidden"
        >
          <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="saved-products-heading"
                className="font-display text-lg font-semibold tracking-tight"
              >
                Saved products
              </h2>
              <p className="text-xs text-muted-foreground" aria-live="polite">
                {items.length} saved {items.length === 1 ? "product" : "products"} ready to
                revisit
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={refresh}
              disabled={loading}
              className="self-start sm:self-auto"
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Refresh
            </Button>
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Tap the heart on any approved product card or details page to save it here for later. Your saved list follows your buyer account across devices."
              action={
                <Button asChild>
                  <Link href="/explore">
                    Explore products
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 p-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
