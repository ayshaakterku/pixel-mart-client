"use client";

import {
  Eye,
  Loader2,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { DownloadButton } from "@/components/store/download-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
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
import { formatDateTime, formatFileSize, formatMoney } from "@/lib/catalog";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  isOrderPaid,
  type BuyerOrder,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/orders";
import { getMyOrders } from "@/lib/orders-api";
import type { PaginationMeta } from "@/lib/types";

type StatusFilter = OrderStatus | "all";

const PAGE_LIMIT = 8;

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

const paymentVariants: Record<PaymentStatus, "success" | "warning" | "destructive" | "secondary"> = {
  paid: "success",
  pending: "warning",
  failed: "destructive",
  cancelled: "secondary",
};

const orderVariants: Record<OrderStatus, "success" | "warning" | "destructive" | "secondary"> = {
  paid: "success",
  pending: "warning",
  failed: "destructive",
  cancelled: "secondary",
};

function OrderDetailsDialog({
  order,
  onOpenChange,
}: {
  order: BuyerOrder | null;
  onOpenChange: (open: boolean) => void;
}) {
  const paid = isOrderPaid(order);

  return (
    <Dialog open={order !== null} onOpenChange={(next) => (!next ? onOpenChange(false) : undefined)}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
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

            <div className="flex flex-wrap gap-2">
              <Badge variant={orderVariants[order.orderStatus]}>
                {ORDER_STATUS_LABELS[order.orderStatus]}
              </Badge>
              <Badge variant={paymentVariants[order.payment.status]}>
                Payment: {PAYMENT_STATUS_LABELS[order.payment.status]}
              </Badge>
            </div>

            <dl className="grid gap-3 rounded-2xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Transaction ID</dt>
                <dd className="break-all font-mono text-xs font-medium">
                  {order.payment.transactionId}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Payment gateway</dt>
                <dd className="font-medium capitalize">{order.payment.gateway}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Order placed</dt>
                <dd className="font-medium">{formatDateTime(order.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Validated at</dt>
                <dd className="font-medium">
                  {order.payment.validatedAt ? formatDateTime(order.payment.validatedAt) : "—"}
                </dd>
              </div>
            </dl>

            {order.payment.failureReason && order.orderStatus !== "paid" ? (
              <p className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive">
                {order.payment.failureReason}
              </p>
            ) : null}

            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {order.items.map((item) => (
                <li key={item.productId} className="flex flex-wrap items-center gap-3 p-3">
                  <div className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    <Image
                      src={item.thumbnail}
                      alt=""
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      <Link
                        href={`/product/${item.slug}`}
                        className="transition-colors hover:text-brand"
                      >
                        {item.name}
                      </Link>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.fileType.toUpperCase()} &middot; {formatFileSize(item.fileSize)}
                      {item.lastDownloadedAt
                        ? ` · Last downloaded ${formatDateTime(item.lastDownloadedAt)}`
                        : ""}
                    </p>
                    <p className="mt-1 text-sm font-medium">{formatMoney(item.finalAmount)}</p>
                  </div>
                  {paid ? (
                    <DownloadButton
                      orderId={order.orderId}
                      productId={item.productId}
                      productName={item.name}
                    />
                  ) : null}
                </li>
              ))}
            </ul>

            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{formatMoney(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Discount</dt>
                <dd className={order.discount > 0 ? "text-moss" : undefined}>
                  {order.discount > 0 ? `-${formatMoney(order.discount)}` : formatMoney(0)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-border pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="font-display text-xl">{formatMoney(order.total)}</dd>
              </div>
            </dl>

            {!paid ? (
              <p className="rounded-xl bg-secondary/60 p-3 text-xs leading-5 text-muted-foreground">
                {order.orderStatus === "pending"
                  ? "This order is waiting for payment. Downloads unlock automatically once Stripe confirms the payment."
                  : order.orderStatus === "cancelled"
                    ? "This checkout was cancelled before payment. You can start a new secure checkout from your cart."
                    : "This payment did not complete. Your cart is still available for another attempt."}
              </p>
            ) : null}

            {order.orderStatus === "pending" && order.payment.gatewayPageUrl ? (
              <Button asChild variant="outline" className="w-full">
                <a href={order.payment.gatewayPageUrl} target="_blank" rel="noopener noreferrer">
                  Continue payment on Stripe
                </a>
              </Button>
            ) : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function BuyerPurchasesView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [detailsOrder, setDetailsOrder] = useState<BuyerOrder | null>(null);

  const [result, setResult] = useState<{
    key: string;
    items: BuyerOrder[];
    meta: PaginationMeta;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  const queryKey = `${statusFilter}|${page}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;
    const key = `${statusFilter}|${page}|${reloadKey}`;

    getMyOrders({
      status: statusFilter === "all" ? undefined : statusFilter,
      page,
      limit: PAGE_LIMIT,
    })
      .then((response) => {
        if (cancelled) return;
        setResult({ key, items: response.items, meta: response.meta });
        setErrorState(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load your purchases."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [statusFilter, page, reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const meta = isCurrent && result ? result.meta : null;
  const hasFilters = statusFilter !== "all";

  function retry() {
    setErrorState(null);
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer"
        title="My purchases"
        description="Every order you have started, with verified payment status and secure downloads for paid products. Download links are short-lived and re-checked on the server."
      />

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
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
          <p className="text-xs text-muted-foreground">
            Paid orders unlock downloads instantly after Stripe is verified.
          </p>
        </div>

        {isError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm text-destructive">{errorState?.message}</p>
            <Button variant="outline" size="sm" onClick={retry}>
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-3 p-4">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex items-center gap-4 rounded-xl border border-border p-3"
              >
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-8 w-16 rounded-lg" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={ReceiptText}
              title={`No ${ORDER_STATUS_LABELS[statusFilter as OrderStatus].toLowerCase()} orders`}
              description="Try another status tab to see the rest of your order history."
              action={
                <Button variant="outline" onClick={() => setStatusFilter("all")}>
                  View all orders
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={ShoppingBag}
              title="No purchases yet"
              description="When you buy a digital product, your order, payment status and secure download links appear here."
              action={
                <Button asChild>
                  <Link href="/explore">Explore products</Link>
                </Button>
              }
            />
          )
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-[920px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment status</TableHead>
                    <TableHead>Order status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((order) => {
                    const paid = isOrderPaid(order);
                    return (
                      <TableRow key={order.id}>
                        <TableCell>
                          <p className="font-mono text-xs font-medium">{order.orderId}</p>
                          <p className="mt-0.5 max-w-[160px] truncate font-mono text-[11px] text-muted-foreground">
                            {order.payment.transactionId}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatDateTime(order.createdAt)}
                        </TableCell>
                        <TableCell className="max-w-[260px]">
                          <div className="space-y-1.5">
                            {order.items.slice(0, 2).map((item) => (
                              <div key={item.productId} className="flex items-center gap-2">
                                <div className="relative h-8 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                                  <Image
                                    src={item.thumbnail}
                                    alt=""
                                    fill
                                    unoptimized
                                    sizes="48px"
                                    className="object-cover"
                                  />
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
                        <TableCell className="whitespace-nowrap font-medium">
                          {formatMoney(order.total)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={paymentVariants[order.payment.status]}>
                            {PAYMENT_STATUS_LABELS[order.payment.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={orderVariants[order.orderStatus]}>
                            {ORDER_STATUS_LABELS[order.orderStatus]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`View details for order ${order.orderId}`}
                              title="View details"
                              onClick={() => setDetailsOrder(order)}
                            >
                              <Eye className="size-4" />
                            </Button>
                            {paid && order.items.length === 1 ? (
                              <DownloadButton
                                orderId={order.orderId}
                                productId={order.items[0]!.productId}
                                productName={order.items[0]!.name}
                                size="icon-sm"
                                variant="ghost"
                                label="Download"
                              />
                            ) : null}
                            {!paid && order.orderStatus === "pending" ? (
                              <span
                                className="inline-flex items-center text-muted-foreground"
                                title="Awaiting payment confirmation"
                              >
                                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                                <span className="sr-only">Awaiting payment confirmation</span>
                              </span>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            {meta ? (
              <PaginationBar meta={meta} onPageChange={setPage} disabled={loading} />
            ) : null}
          </>
        )}
      </div>

      <OrderDetailsDialog
        order={detailsOrder}
        onOpenChange={(open) => {
          if (!open) setDetailsOrder(null);
        }}
      />
    </div>
  );
}
