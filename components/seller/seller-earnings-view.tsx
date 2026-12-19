"use client";

import { CalendarDays, Info, Percent, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError, TableSkeleton } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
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
import { formatMoney } from "@/lib/catalog";
import type { SellerEarnings } from "@/lib/dashboard";
import { getSellerEarnings } from "@/lib/dashboard-api";

export function SellerEarningsView() {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{ key: number; data: SellerEarnings } | null>(null);
  const [errorState, setErrorState] = useState<{ key: number; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const key = reloadKey;

    getSellerEarnings()
      .then((data) => {
        if (cancelled) return;
        setResult({ key, data });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your earnings."),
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
        title="Earnings"
        description="Gross sales, the 10% platform commission and your 90% net share from verified paid orders. History is grouped by month."
        actions={
          <Button variant="outline" asChild>
            <Link href="/dashboard/seller/sales">View sales</Link>
          </Button>
        }
      />

      <div className="surface-card flex items-start gap-3 p-4 text-sm leading-relaxed text-muted-foreground">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
        <p>
          Commission is calculated per paid item as 10% rounded to the nearest cent, and your net
          earnings are the remaining 90%. Automatic payouts are not enabled yet; this page tracks
          what you have earned from completed sales.
        </p>
      </div>

      {isError ? (
        <div className="surface-card">
          <LoadError
            message={errorState?.message ?? "Could not load your earnings."}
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
          <div className="surface-card">
            <TableSkeleton rows={4} />
          </div>
        </>
      ) : (
        <>
          <StatGrid>
            <StatCard
              icon={TrendingUp}
              label="Gross sales"
              value={formatMoney(data.summary.gross)}
              hint="Total paid sales before commission"
              tone="brand"
            />
            <StatCard
              icon={Percent}
              label="Platform commission (10%)"
              value={formatMoney(data.summary.commission)}
              hint="Retained by PixelMart per paid item"
              tone="rose"
            />
            <StatCard
              icon={Wallet}
              label="Net earnings (90%)"
              value={formatMoney(data.summary.net)}
              hint="Your share of paid sales"
              tone="moss"
            />
            <StatCard
              icon={CalendarDays}
              label="Paid units"
              value={data.summary.units}
              hint="Items included in these totals"
              tone="ink"
            />
          </StatGrid>

          <div className="surface-card overflow-hidden">
            <div className="border-b border-border px-4 py-3.5 sm:px-5">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Monthly earnings history
              </h2>
              <p className="text-xs text-muted-foreground">
                Months with at least one paid sale, newest first.
              </p>
            </div>

            {data.history.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="No earnings yet"
                description="Once a buyer pays for one of your products, each month's gross sales, commission and net earnings will be listed here."
                action={
                  <Button asChild>
                    <Link href="/dashboard/seller/products/add">Add a product</Link>
                  </Button>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead className="text-right">Units</TableHead>
                      <TableHead className="text-right">Gross sales</TableHead>
                      <TableHead className="text-right">Commission (10%)</TableHead>
                      <TableHead className="text-right">Net earnings (90%)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.history.map((row) => (
                      <TableRow key={row.month}>
                        <TableCell className="whitespace-nowrap font-medium">{row.label}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.units}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatMoney(row.gross)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          &minus;{formatMoney(row.commission)}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-moss">
                          {formatMoney(row.earnings)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
