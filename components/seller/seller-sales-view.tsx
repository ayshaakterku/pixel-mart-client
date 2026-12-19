"use client";

import { Percent, ShieldCheck, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError, TableSkeleton } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { StatCard, StatCardSkeleton, StatGrid } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getApiErrorMessage } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/catalog";
import type { SellerEarningsSummary, SellerSale } from "@/lib/dashboard";
import { getSellerSales } from "@/lib/dashboard-api";
import type { PaginationMeta } from "@/lib/types";

const PAGE_LIMIT = 8;

export function SellerSalesView() {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    items: SellerSale[];
    meta: PaginationMeta;
    summary: SellerEarningsSummary;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  const queryKey = `${page}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;
    const key = `${page}|${reloadKey}`;

    getSellerSales({ page, limit: PAGE_LIMIT })
      .then((response) => {
        if (cancelled) return;
        setResult({
          key,
          items: response.items,
          meta: response.meta,
          summary: response.summary,
        });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your sales."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const meta = isCurrent && result ? result.meta : null;
  const summary = isCurrent && result ? result.summary : null;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller"
        title="Sales"
        description="Every paid line item from your store, with gross price, the 10% platform commission rounded per item, and your 90% net earnings."
        actions={
          <Button variant="outline" asChild>
            <Link href="/dashboard/seller/earnings">View earnings</Link>
          </Button>
        }
      />

      {loading && !summary ? (
        <StatGrid>
          {[0, 1, 2, 3].map((item) => (
            <StatCardSkeleton key={item} />
          ))}
        </StatGrid>
      ) : (
        <StatGrid>
          <StatCard
            icon={ShoppingBag}
            label="Units sold"
            value={summary?.units ?? 0}
            hint="Paid items across all orders"
            tone="ink"
          />
          <StatCard
            icon={TrendingUp}
            label="Gross sales"
            value={formatMoney(summary?.gross ?? 0)}
            hint="Before platform commission"
            tone="brand"
          />
          <StatCard
            icon={Percent}
            label="Platform commission (10%)"
            value={formatMoney(summary?.commission ?? 0)}
            hint="Rounded per item to the nearest cent"
            tone="rose"
          />
          <StatCard
            icon={Wallet}
            label="Net earnings (90%)"
            value={formatMoney(summary?.net ?? 0)}
            hint="Gross minus platform commission"
            tone="moss"
          />
        </StatGrid>
      )}

      <div className="surface-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight">Paid line items</h2>
            <p className="text-xs text-muted-foreground">
              Newest paid items first. Unpaid and cancelled orders are excluded.
            </p>
          </div>
        </div>

        {isError ? (
          <LoadError
            message={errorState?.message ?? "Could not load your sales."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        ) : loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          page > 1 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No sales on this page"
              description="There are no more paid line items to show."
              action={
                <Button variant="outline" onClick={() => setPage(1)}>
                  Back to first page
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={ShoppingBag}
              title="No sales yet"
              description="When a buyer completes payment for one of your approved products, the order line appears here with gross, commission and net amounts."
              action={
                <Button asChild>
                  <Link href="/dashboard/seller/products/add">Add a product</Link>
                </Button>
              }
            />
          )
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-[960px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Gross</TableHead>
                    <TableHead className="text-right">Commission (10%)</TableHead>
                    <TableHead className="text-right">Net (90%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((sale) => (
                    <TableRow key={`${sale.id}-${sale.date}`}>
                      <TableCell className="whitespace-nowrap font-mono text-xs font-medium">
                        {sale.orderId}
                      </TableCell>
                      <TableCell className="max-w-[260px]">
                        <div className="flex items-center gap-3">
                          <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                            {sale.thumbnail ? (
                              <Image
                                src={sale.thumbnail}
                                alt=""
                                fill
                                unoptimized
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/product/${sale.slug}`}
                              className="block truncate text-sm font-medium transition-colors hover:text-brand"
                            >
                              {sale.name}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {sale.fileType.toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDateTime(sale.date)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{sale.quantity}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatMoney(sale.gross)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        &minus;{formatMoney(sale.commission)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums text-moss">
                        {formatMoney(sale.net)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {meta ? (
              <PaginationBar meta={meta} onPageChange={setPage} disabled={loading} />
            ) : null}
          </>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="size-3.5" />
        Figures include only orders verified as paid by the payment webhook.
      </p>
    </div>
  );
}
