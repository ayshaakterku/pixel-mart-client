"use client";

import {
  BadgeCheck,
  Clock3,
  Package,
  ReceiptText,
  ShieldCheck,
  Store,
  Users,
  UserX,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AdminCategoryChart,
  AdminRegistrationsChart,
  AdminRevenueChart,
  ChartCard,
} from "@/components/dashboard/charts";
import { LoadError } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { StatCard, StatCardSkeleton, StatGrid } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/catalog";
import type { AdminDashboard } from "@/lib/dashboard";
import { getAdminDashboard } from "@/lib/dashboard-api";

export function AdminDashboardView() {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{ key: number; data: AdminDashboard } | null>(null);
  const [errorState, setErrorState] = useState<{ key: number; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const key = reloadKey;

    getAdminDashboard()
      .then((data) => {
        if (cancelled) return;
        setResult({ key, data });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load the platform overview."),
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
        eyebrow="Admin"
        title="Overview"
        description="Live marketplace health across accounts, listings, approvals, orders and verified revenue. Every number and chart comes from MongoDB aggregation pipelines."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/dashboard/admin/orders">Orders</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/admin/products">Review products</Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <div className="surface-card">
          <LoadError
            message={errorState?.message ?? "Could not load the platform overview."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        </div>
      ) : loading || !data ? (
        <>
          <StatGrid>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
              <StatCardSkeleton key={item} />
            ))}
          </StatGrid>
          <div className="surface-card space-y-4 p-6">
            <Skeleton className="h-5 w-60" />
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="surface-card space-y-4 p-6">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
            <div className="surface-card space-y-4 p-6">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          </div>
        </>
      ) : (
        <>
          <StatGrid>
            <StatCard
              icon={Users}
              label="Total users"
              value={data.stats.totalUsers}
              hint={`${data.stats.admins} ${data.stats.admins === 1 ? "admin" : "admins"} on the platform`}
              tone="ink"
            />
            <StatCard
              icon={Store}
              label="Sellers"
              value={data.stats.sellers}
              hint="Accounts with the seller role"
              tone="brand"
            />
            <StatCard
              icon={BadgeCheck}
              label="Buyers"
              value={data.stats.buyers}
              hint="Accounts with the buyer role"
              tone="moss"
            />
            <StatCard
              icon={UserX}
              label="Blocked users"
              value={data.stats.blockedUsers}
              hint="Cannot perform authenticated actions"
              tone="rose"
            />
            <StatCard
              icon={Package}
              label="Total products"
              value={data.stats.totalProducts}
              hint={`${data.stats.approvedProducts} approved and live`}
              tone="ink"
            />
            <StatCard
              icon={Clock3}
              label="Pending approvals"
              value={data.stats.pendingApprovals}
              hint={`${data.stats.pendingProducts} products · ${data.stats.pendingSellerApplications} seller applications`}
              tone="gold"
            />
            <StatCard
              icon={ReceiptText}
              label="Total orders"
              value={data.stats.totalOrders}
              hint={`${data.stats.paidOrders} verified paid`}
              tone="brand"
            />
            <StatCard
              icon={Wallet}
              label="Verified gross revenue"
              value={formatMoney(data.stats.verifiedGrossRevenue)}
              hint="Paid orders confirmed by the gateway only"
              tone="moss"
            />
          </StatGrid>

          <ChartCard
            title="Monthly sales & verified revenue"
            description="Verified paid revenue and paid order count for the last 12 months. Pending, failed and cancelled orders are never included."
            action={
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/admin/payments">
                  <ShieldCheck className="size-3.5" />
                  Payments
                </Link>
              </Button>
            }
          >
            <AdminRevenueChart data={data.monthlySales} />
          </ChartCard>

          <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard
              title="New registrations"
              description="Accounts created per month over the last 12 months."
            >
              <AdminRegistrationsChart data={data.monthlyRegistrations} />
            </ChartCard>
            <ChartCard
              title="Category distribution"
              description="Product submissions by category, including pending and archived listings."
            >
              <AdminCategoryChart data={data.categoryDistribution} />
            </ChartCard>
          </div>

          <section className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold tracking-tight">
                Moderation queues
              </h2>
              <p className="text-xs text-muted-foreground">
                {data.stats.pendingApprovals === 0
                  ? "Everything is reviewed — there are no pending approvals right now."
                  : `${data.stats.pendingApprovals} ${data.stats.pendingApprovals === 1 ? "item is" : "items are"} waiting for review.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/admin/sellers">
                  Seller applications ({data.stats.pendingSellerApplications})
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/admin/products">
                  Products ({data.stats.pendingProducts} pending)
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/admin/reviews">Reviews</Link>
              </Button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
