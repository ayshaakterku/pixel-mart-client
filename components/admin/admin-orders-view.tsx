"use client";

import { Eye, ReceiptText, Search, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError, TableSkeleton } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiErrorMessage } from "@/lib/api";
import {
  formatDateTime,
  formatFileSize,
  formatMoney,
} from "@/lib/catalog";
import type { AdminOrder } from "@/lib/dashboard";
import { getAdminOrders } from "@/lib/dashboard-api";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/orders";
import type { PaginationMeta } from "@/lib/types";

type StatusFilter = OrderStatus | "all";

const PAGE_LIMIT = 10;

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

function AdminOrderDetailsDialog({
  order,
  onOpenChange,
}: {
  order: AdminOrder | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={order !== null} onOpenChange={(next) => (!next ? onOpenChange(false) : undefined)}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        {order ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl font-semibold tracking-tight">
                Order details
              </DialogTitle>
              <DialogDescription>
                Placed {formatDateTime(order.createdAt)} &middot;{" "}
                <span className="font-mono">{order.orderId}</span>
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.orderStatus} />
              <PaymentStatusBadge status={order.payment.status} />
              <Badge variant="outline">Gateway: Stripe</Badge>
            </div>

            <div className="rounded-2xl border border-border bg-background/60 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Buyer
              </p>
              {order.buyer ? (
                <div className="mt-1.5">
                  <p className="text-sm font-medium">{order.buyer.name}</p>
                  <p className="text-xs text-muted-foreground">{order.buyer.email}</p>
                </div>
              ) : (
                <p className="mt-1.5 text-sm text-muted-foreground">Buyer account unavailable</p>
              )}
            </div>

            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {order.items.map((item, index) => (
                <li key={`${item.productId}-${index}`} className="flex items-start gap-3 p-3">
                  <div className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt=""
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/${item.slug}`}
                      className="block truncate text-sm font-semibold transition-colors hover:text-brand"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.fileType.toUpperCase()} &middot; {formatFileSize(item.fileSize)}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                      Seller: {item.sellerId}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      List {formatMoney(item.price)}
                      {item.discountPrice !== null
                        ? ` · Discounted ${formatMoney(item.discountPrice)}`
                        : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold tabular-nums">
                      {formatMoney(item.finalAmount)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">Qty {item.quantity}</p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatMoney(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Discount</dt>
                <dd className={order.discount > 0 ? "tabular-nums text-moss" : "tabular-nums"}>
                  {order.discount > 0 ? `-${formatMoney(order.discount)}` : formatMoney(0)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-border pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="font-display text-xl tabular-nums">{formatMoney(order.total)}</dd>
              </div>
            </dl>

            <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Payment verification
              </p>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Transaction ID</dt>
                  <dd className="mt-0.5 break-all font-mono text-xs font-medium">
                    {order.payment.transactionId}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Gateway</dt>
                  <dd className="mt-0.5 font-medium capitalize">{order.payment.gateway}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Charged amount</dt>
                  <dd className="mt-0.5 font-medium tabular-nums">
                    {formatMoney(order.payment.amount)} {order.payment.currency.toUpperCase()}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Validated at</dt>
                  <dd className="mt-0.5 font-medium">
                    {order.payment.validatedAt
                      ? formatDateTime(order.payment.validatedAt)
                      : "Not validated yet"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Paid at</dt>
                  <dd className="mt-0.5 font-medium">
                    {order.paidAt ? formatDateTime(order.paidAt) : "Not paid"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Order status</dt>
                  <dd className="mt-0.5 font-medium">
                    {ORDER_STATUS_LABELS[order.orderStatus]}
                  </dd>
                </div>
              </dl>
              {order.payment.failureReason ? (
                <p className="rounded-xl border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs leading-5 text-destructive">
                  {order.payment.failureReason}
                </p>
              ) : null}
            </div>

            <p className="flex items-start gap-2 rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-moss" />
              Payment status can only be changed by Stripe webhook verification or the
              server&apos;s session confirmation. Orders cannot be marked paid manually.
            </p>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function AdminOrdersView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [detailsOrder, setDetailsOrder] = useState<AdminOrder | null>(null);

  const [result, setResult] = useState<{
    key: string;
    items: AdminOrder[];
    meta: PaginationMeta;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  const queryKey = `${statusFilter}|${debouncedSearch}|${page}|${reloadKey}`;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const key = `${statusFilter}|${debouncedSearch}|${page}|${reloadKey}`;

    getAdminOrders({
      status: statusFilter === "all" ? undefined : statusFilter,
      q: debouncedSearch || undefined,
      page,
      limit: PAGE_LIMIT,
    })
      .then((response) => {
        if (cancelled) return;
        setResult({ key, items: response.items, meta: response.meta });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load orders."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [statusFilter, debouncedSearch, page, reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const meta = isCurrent && result ? result.meta : null;
  const searching = debouncedSearch !== "";
  const hasFilters = statusFilter !== "all" || searching;

  function clearFilters() {
    setStatusFilter("all");
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }

  let emptyTitle = "No orders yet";
  let emptyDescription =
    "Orders created at checkout will appear here with their gateway-verified payment status.";
  if (searching) {
    emptyTitle = "No orders match your search";
    emptyDescription =
      "Search matches order IDs and buyer email addresses. Check the spelling or clear the filters.";
  } else if (statusFilter !== "all") {
    emptyTitle = `No ${ORDER_STATUS_LABELS[statusFilter as OrderStatus].toLowerCase()} orders`;
    emptyDescription = "Try another status tab to see the rest of the order history.";
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin"
        title="Orders"
        description="Search every order by ID or buyer email, filter by status and inspect items and totals. Payment state comes only from verified gateway checks — there is no manual mark-paid action."
      />

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center xl:justify-between">
          <Tabs
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as StatusFilter);
              setPage(1);
            }}
          >
            <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
              {statusTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="px-3">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative w-full xl:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search order ID or buyer email…"
              aria-label="Search orders by order ID or buyer email"
              className="pl-9"
            />
          </div>
        </div>

        {isError ? (
          <LoadError
            message={errorState?.message ?? "Could not load orders."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        ) : loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={emptyTitle}
            description={emptyDescription}
            action={
              hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-[1080px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Order status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <p className="font-mono text-xs font-medium">{order.orderId}</p>
                        <p className="mt-0.5 max-w-[160px] truncate font-mono text-[11px] text-muted-foreground">
                          {order.payment.transactionId}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[180px]">
                        <p className="truncate text-sm font-medium">
                          {order.buyer?.name ?? "Unknown buyer"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {order.buyer?.email ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[260px]">
                        <div className="space-y-1.5">
                          {order.items.slice(0, 2).map((item, index) => (
                            <div key={`${item.productId}-${index}`} className="flex items-center gap-2">
                              <div className="relative h-8 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                                {item.thumbnail ? (
                                  <Image
                                    src={item.thumbnail}
                                    alt=""
                                    fill
                                    unoptimized
                                    sizes="48px"
                                    className="object-cover"
                                  />
                                ) : null}
                              </div>
                              <Link
                                href={`/product/${item.slug}`}
                                className="truncate text-sm font-medium hover:text-brand"
                              >
                                {item.name}
                              </Link>
                            </div>
                          ))}
                          {order.items.length > 2 ? (
                            <p className="text-xs text-muted-foreground">
                              +{order.items.length - 2} more{" "}
                              {order.items.length - 2 === 1 ? "product" : "products"}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-medium tabular-nums">
                        {formatMoney(order.total)}
                      </TableCell>
                      <TableCell>
                        <OrderStatusBadge status={order.orderStatus} />
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge status={order.payment.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDateTime(order.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View details for order ${order.orderId}`}
                            title="View details"
                            onClick={() => setDetailsOrder(order)}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </div>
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

      <AdminOrderDetailsDialog
        order={detailsOrder}
        onOpenChange={(open) => {
          if (!open) setDetailsOrder(null);
        }}
      />
    </div>
  );
}
