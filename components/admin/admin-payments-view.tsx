"use client";

import { CreditCard, Eye, Lock, Search } from "lucide-react";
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
import { formatDateTime, formatMoney } from "@/lib/catalog";
import type { AdminPayment } from "@/lib/dashboard";
import { getAdminPayments } from "@/lib/dashboard-api";
import {
  PAYMENT_STATUS_LABELS,
  type PaymentStatus,
} from "@/lib/orders";
import type { PaginationMeta } from "@/lib/types";

type StatusFilter = PaymentStatus | "all";

const PAGE_LIMIT = 10;

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

function PaymentDetailsDialog({
  payment,
  onOpenChange,
}: {
  payment: AdminPayment | null;
  onOpenChange: (open: boolean) => void;
}) {
  const details = payment?.validationDetails ?? null;

  return (
    <Dialog
      open={payment !== null}
      onOpenChange={(next) => (!next ? onOpenChange(false) : undefined)}
    >
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        {payment ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl font-semibold tracking-tight">
                Payment details
              </DialogTitle>
              <DialogDescription>
                Embedded payment record for order <span className="font-mono">{payment.orderId}</span>
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap gap-2">
              <PaymentStatusBadge status={payment.status} />
              <OrderStatusBadge status={payment.orderStatus} />
              <Badge variant="outline">Gateway: Stripe</Badge>
            </div>

            <dl className="grid gap-3 rounded-2xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Transaction ID</dt>
                <dd className="mt-0.5 break-all font-mono text-xs font-medium">
                  {payment.transactionId}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Order ID</dt>
                <dd className="mt-0.5 break-all font-mono text-xs font-medium">
                  {payment.orderId}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Buyer</dt>
                <dd className="mt-0.5 font-medium">
                  {payment.buyer?.name ?? "Unknown buyer"}
                </dd>
                <dd className="text-xs text-muted-foreground">{payment.buyer?.email ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Amount</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatMoney(payment.amount)}{" "}
                  <span className="text-xs text-muted-foreground">
                    {payment.currency.toUpperCase()}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Validated at</dt>
                <dd className="mt-0.5 font-medium">
                  {payment.validatedAt ? formatDateTime(payment.validatedAt) : "Not validated yet"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Order created</dt>
                <dd className="mt-0.5 font-medium">{formatDateTime(payment.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Payment status</dt>
                <dd className="mt-0.5 font-medium">
                  {PAYMENT_STATUS_LABELS[payment.status]}
                </dd>
              </div>
            </dl>

            {payment.failureReason ? (
              <p className="rounded-xl border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs leading-5 text-destructive">
                {payment.failureReason}
              </p>
            ) : null}

            <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Safe gateway verification details
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Non-sensitive facts recorded when the server re-fetched the Checkout Session.
                </p>
              </div>

              {details ? (
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-muted-foreground">Checkout session ID</dt>
                    <dd className="mt-0.5 break-all font-mono text-xs font-medium">
                      {details.sessionId ?? "Not recorded"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Session mode</dt>
                    <dd className="mt-0.5 font-medium">{details.mode ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Session status</dt>
                    <dd className="mt-0.5 font-medium">{details.status ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Gateway payment status</dt>
                    <dd className="mt-0.5 font-medium">{details.paymentStatus ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Gateway amount total</dt>
                    <dd className="mt-0.5 font-medium tabular-nums">
                      {details.amountTotal !== null ? formatMoney(details.amountTotal) : "—"}{" "}
                      {details.currency ? (
                        <span className="text-xs text-muted-foreground">
                          {details.currency.toUpperCase()}
                        </span>
                      ) : null}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Livemode</dt>
                    <dd className="mt-0.5 font-medium">
                      {details.livemode === null ? "—" : details.livemode ? "Yes" : "No (test mode)"}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No gateway validation details recorded yet. They are added once Stripe confirms
                  the Checkout Session.
                </p>
              )}
            </div>

            <p className="flex items-start gap-2 rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0 text-moss" />
              Sensitive payment data is never stored or displayed here. Card numbers, secret keys
              and raw gateway payloads never reach PixelMart&apos;s database.
            </p>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function AdminPaymentsView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [detailsPayment, setDetailsPayment] = useState<AdminPayment | null>(null);

  const [result, setResult] = useState<{
    key: string;
    items: AdminPayment[];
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

    getAdminPayments({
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
          message: getApiErrorMessage(error, "Could not load payments."),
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

  let emptyTitle = "No payments yet";
  let emptyDescription =
    "Payment records are created from checkout sessions and updated only after gateway verification.";
  if (searching) {
    emptyTitle = "No payments match your search";
    emptyDescription =
      "Search matches transaction IDs, order IDs and buyer email addresses. Try a different term or clear the filters.";
  } else if (statusFilter !== "all") {
    emptyTitle = `No ${PAYMENT_STATUS_LABELS[statusFilter as PaymentStatus].toLowerCase()} payments`;
    emptyDescription = "Try another status tab to see the rest of the payment records.";
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin"
        title="Payments"
        description="Audit payment records from order checkout: transaction ID, gateway, amount, status and validation date. Only safe, non-sensitive verification facts are stored and shown."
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
              placeholder="Transaction ID, order ID or buyer email…"
              aria-label="Search payments by transaction ID, order ID or buyer email"
              className="pl-9"
            />
          </div>
        </div>

        {isError ? (
          <LoadError
            message={errorState?.message ?? "Could not load payments."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        ) : loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={CreditCard}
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
              <Table className="min-w-[980px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Gateway</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Validated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        <p className="max-w-[200px] truncate font-mono text-xs font-medium">
                          {payment.transactionId}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs">
                        {payment.orderId}
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <p className="truncate text-sm font-medium">
                          {payment.buyer?.name ?? "Unknown buyer"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {payment.buyer?.email ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm capitalize">
                        {payment.gateway}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-medium tabular-nums">
                        {formatMoney(payment.amount)}
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge status={payment.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {payment.validatedAt
                          ? formatDateTime(payment.validatedAt)
                          : "Not validated"}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View payment ${payment.transactionId}`}
                            title="View details"
                            onClick={() => setDetailsPayment(payment)}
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

      <PaymentDetailsDialog
        payment={detailsPayment}
        onOpenChange={(open) => {
          if (!open) setDetailsPayment(null);
        }}
      />
    </div>
  );
}
