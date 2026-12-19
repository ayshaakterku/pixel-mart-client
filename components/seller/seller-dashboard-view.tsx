"use client";

import {
  ArrowRight,
  Package,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChartCard, SellerSalesEarningsChart } from "@/components/dashboard/charts";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { StatCard, StatCardSkeleton, StatGrid } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/catalog";
import type { SellerDashboard } from "@/lib/dashboard";
import { getSellerDashboard } from "@/lib/dashboard-api";

export function SellerDashboardView() {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{ key: number; data: SellerDashboard } | null>(null);
  const [errorState, setErrorState] = useState<{ key: number; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const key = reloadKey;

    getSellerDashboard()
      .then((data) => {
        if (cancelled) return;
        setResult({ key, data });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your seller overview."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = result?.key !== reloadKey && errorState?.key !== reloadKey;
  const isError = errorState?.key === reloadKey;
  const data = result?.key === reloadKey ? result.data : null;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller"
        title="Overview"
        description="Track your listings, paid sales, net earnings after the 10% platform commission, and storefront rating. Every figure is calculated live from MongoDB."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/dashboard/seller/products">My products</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/seller/products/add">
                <PlusCircle className="size-4" />
                Add product
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <div className="surface-card">
          <LoadError
            message={errorState?.message ?? "Could not load your seller overview."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        </div>
      ) : loading || !data ? (
        <>
          <StatGrid>
            {[0, 1, 2, 3].map((item) => (
              <StatCardSkeleton key={item} />
            ))}
          </StatGrid>
          <div className="surface-card space-y-4 p-6">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        </>
      ) : (
        <>
          <StatGrid>
            <StatCard
              icon={Package}
              label="Total products"
              value={data.stats.totalProducts}
              hint={`${data.stats.approvedProducts} approved · ${data.stats.pendingProducts} pending · ${data.stats.rejectedProducts} rejected`}
              tone="brand"
            />
            <StatCard
              icon={ShoppingBag}
              label="Total sales"
              value={data.stats.totalSales}
              hint="Paid units across your products"
              tone="ink"
            />
            <StatCard
              icon={Wallet}
              label="Net earnings"
              value={formatMoney(data.stats.earnings)}
              hint={`${formatMoney(data.stats.commission)} commission on ${formatMoney(data.stats.grossRevenue)} gross`}
              tone="moss"
            />
            <StatCard
              icon={Star}
              label="Average rating"
              value={data.stats.ratingCount > 0 ? data.stats.averageRating.toFixed(2) : "—"}
              hint={
                data.stats.ratingCount > 0
                  ? `From ${data.stats.ratingCount} verified ${data.stats.ratingCount === 1 ? "rating" : "ratings"}`
                  : "No verified ratings yet"
              }
              tone="gold"
            />
          </StatGrid>

          <ChartCard
            title="Monthly sales & earnings"
            description="Gross sales and your 90% net earnings for the last 12 months, based on paid orders."
          >
            {loading ? (
              <Skeleton className="h-72 w-full rounded-xl" />
            ) : (
              <SellerSalesEarningsChart data={data.monthlySales} />
            )}
          </ChartCard>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <section className="surface-card min-w-0 overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    Best-selling products
                  </h2>
                  <p className="text-xs text-muted-foreground">Ranked by paid units sold</p>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/seller/sales">
                    All sales
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>

              {data.bestSellers.length === 0 ? (
                <EmptyState
                  icon={TrendingUp}
                  title="No sales yet"
                  description="Once a buyer pays for one of your approved products, your best sellers will rank here."
                  action={
                    <Button asChild>
                      <Link href="/dashboard/seller/products/add">Add a product</Link>
                    </Button>
                  }
                />
              ) : (
                <ol className="divide-y divide-border">
                  {data.bestSellers.map((product, index) => (
                    <li key={product.productId} className="flex items-center gap-3 px-5 py-3.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted font-display text-sm font-semibold text-muted-foreground">
                        {index + 1}
                      </span>
                      <div className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                        {product.thumbnail ? (
                          <Image
                            src={product.thumbnail}
                            alt=""
                            fill
                            unoptimized
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/product/${product.slug}`}
                          className="block truncate text-sm font-medium transition-colors hover:text-brand"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {product.units} {product.units === 1 ? "unit" : "units"} sold &middot;{" "}
                          {formatMoney(product.gross)} gross
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums">
                          {product.ratingCount > 0 ? product.ratingAvg.toFixed(1) : "—"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {product.ratingCount > 0
                            ? `${product.ratingCount} ${product.ratingCount === 1 ? "rating" : "ratings"}`
                            : "No ratings"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="surface-card flex min-w-0 flex-col gap-4 p-5 md:p-6">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  Payout breakdown
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  PixelMart keeps a flat 10% commission on each paid item. Your 90% net share is
                  tracked here; automatic payouts are not enabled yet.
                </p>
              </div>
              <dl className="space-y-2.5 rounded-xl border border-border bg-background/60 p-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Gross sales</dt>
                  <dd className="font-medium tabular-nums">{formatMoney(data.stats.grossRevenue)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Platform commission (10%)</dt>
                  <dd className="tabular-nums text-muted-foreground">
                    &minus;{formatMoney(data.stats.commission)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5 text-base font-semibold">
                  <dt>Your net earnings</dt>
                  <dd className="font-display text-xl tabular-nums">
                    {formatMoney(data.stats.earnings)}
                  </dd>
                </div>
              </dl>
              <div className="mt-auto flex flex-wrap gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard/seller/earnings">
                    <Wallet className="size-3.5" />
                    Earnings history
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/seller/reviews">
                    <ReceiptText className="size-3.5" />
                    Reviews
                  </Link>
                </Button>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
