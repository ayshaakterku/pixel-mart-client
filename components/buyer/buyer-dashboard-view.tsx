"use client";

import {
  ArrowRight,
  Download,
  MessageSquare,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { StatCard, StatCardSkeleton, StatGrid } from "@/components/dashboard/stat-card";
import { DownloadButton } from "@/components/store/download-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import {
  formatDateTime,
  formatFileSize,
  formatMoney,
} from "@/lib/catalog";
import type { BuyerDashboard } from "@/lib/dashboard";
import { getBuyerDashboard } from "@/lib/dashboard-api";

export function BuyerDashboardView() {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{ key: number; data: BuyerDashboard } | null>(null);
  const [errorState, setErrorState] = useState<{ key: number; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const key = reloadKey;

    getBuyerDashboard()
      .then((data) => {
        if (cancelled) return;
        setResult({ key, data });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your dashboard."),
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
        eyebrow="Buyer"
        title="Overview"
        description="Your purchases, secure downloads and verified reviews at a glance. Totals count paid orders only, verified by the server."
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
            message={errorState?.message ?? "Could not load your dashboard."}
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
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="surface-card space-y-4 p-6">
              <Skeleton className="h-5 w-40" />
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
            <div className="surface-card space-y-4 p-6">
              <Skeleton className="h-5 w-48" />
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <Skeleton className="h-11 w-16 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <StatGrid>
            <StatCard
              icon={ShoppingBag}
              label="Total purchases"
              value={data.stats.totalPurchases}
              hint="Paid orders in your account"
              tone="brand"
            />
            <StatCard
              icon={Wallet}
              label="Total spent"
              value={formatMoney(data.stats.totalSpent)}
              hint="Across all verified payments"
              tone="moss"
            />
            <StatCard
              icon={PackageCheck}
              label="Downloadable products"
              value={data.stats.downloadableProducts}
              hint="Unique products unlocked by paid orders"
              tone="ink"
            />
            <StatCard
              icon={MessageSquare}
              label="Total reviews"
              value={data.stats.totalReviews}
              hint="Published reviews you have written"
              tone="gold"
            />
          </StatGrid>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="surface-card flex min-w-0 flex-col overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    Recent purchases
                  </h2>
                  <p className="text-xs text-muted-foreground">Your latest paid orders</p>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/buyer/purchases">
                    View all
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>

              {data.recentPurchases.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No purchases yet"
                  description="When you complete a secure checkout, your paid orders and downloads appear here."
                  action={
                    <Button asChild>
                      <Link href="/explore">Explore products</Link>
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-border">
                  {data.recentPurchases.map((order) => (
                    <li key={order.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {order.items.map((item) => item.name).join(", ")}
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                          <span className="font-mono">{order.orderId}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>{formatDateTime(order.paidAt ?? order.createdAt)}</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold tabular-nums">
                          {formatMoney(order.total)}
                        </span>
                        <OrderStatusBadge status={order.orderStatus} />
                        <PaymentStatusBadge status={order.payment.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="surface-card flex min-w-0 flex-col overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    Recently accessed downloads
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Paid products you downloaded most recently
                  </p>
                </div>
              </div>

              {data.recentDownloads.length === 0 ? (
                <EmptyState
                  icon={Download}
                  title="No downloads yet"
                  description="Products you download from paid orders are listed here so you can grab them again quickly."
                  action={
                    data.recentPurchases.length > 0 ? (
                      <Button variant="outline" asChild>
                        <Link href="/dashboard/buyer/purchases">Go to purchases</Link>
                      </Button>
                    ) : (
                      <Button asChild>
                        <Link href="/explore">Explore products</Link>
                      </Button>
                    )
                  }
                />
              ) : (
                <ul className="divide-y divide-border">
                  {data.recentDownloads.map((item) => (
                    <li
                      key={`${item.orderId}-${item.productId}`}
                      className="flex flex-wrap items-center gap-3 px-5 py-3"
                    >
                      <div className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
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
                          href={`/product/${item.slug}`}
                          className="block truncate text-sm font-medium transition-colors hover:text-brand"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.fileType.toUpperCase()} &middot; {formatFileSize(item.fileSize)}{" "}
                          &middot; Last downloaded {formatDateTime(item.lastDownloadedAt)}
                        </p>
                      </div>
                      <DownloadButton
                        orderId={item.orderId}
                        productId={item.productId}
                        productName={item.name}
                        variant="outline"
                        size="sm"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <ReceiptText aria-hidden="true" className="size-4 text-brand" />
              Need a receipt, order status or download link? Open your full purchase history.
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/buyer/purchases">Purchases</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/buyer/reviews">Reviews</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/buyer/profile">Profile</Link>
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
