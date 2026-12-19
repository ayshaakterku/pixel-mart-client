"use client";

import {
  AlertCircle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ReceiptText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { DownloadButton } from "@/components/store/download-button";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { clearCart } from "@/lib/cart";
import { formatDateTime, formatFileSize, formatMoney } from "@/lib/catalog";
import { isOrderPaid, type BuyerOrder, type OrderStatus } from "@/lib/orders";
import { cancelOrder, confirmStripePayment, getMyOrder } from "@/lib/orders-api";

const STATUS_BADGE_VARIANT: Record<
  OrderStatus,
  "success" | "warning" | "destructive" | "secondary"
> = {
  paid: "success",
  pending: "warning",
  failed: "destructive",
  cancelled: "secondary",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const labels: Record<OrderStatus, string> = {
    pending: "Pending payment",
    paid: "Paid",
    failed: "Payment failed",
    cancelled: "Cancelled",
  };
  return <Badge variant={STATUS_BADGE_VARIANT[status]}>{labels[status]}</Badge>;
}

function useOrderIdParam(): string {
  const searchParams = useSearchParams();
  return (searchParams.get("orderId") ?? "").trim();
}

function PaymentShell({
  icon,
  tone,
  eyebrow,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  tone: "success" | "warning" | "danger" | "neutral" | "brand";
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const toneClass = {
    success: "bg-moss/12 text-moss",
    warning: "bg-gold/25 text-gold-foreground",
    danger: "bg-destructive/10 text-destructive",
    neutral: "bg-muted text-muted-foreground",
    brand: "bg-brand/12 text-brand",
  }[tone];

  return (
    <section className="container-page py-10 md:py-16">
      <div className="surface-card mx-auto max-w-2xl p-6 text-center sm:p-8">
        <div
          aria-hidden="true"
          className={`mx-auto flex size-14 items-center justify-center rounded-2xl ${toneClass}`}
        >
          {icon}
        </div>
        <p className="eyebrow mt-5">{eyebrow}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {children ? <div className="mt-6 text-left">{children}</div> : null}
      </div>
    </section>
  );
}

function OrderFactsCard({ order, showPaymentDetails = false }: { order: BuyerOrder; showPaymentDetails?: boolean }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-secondary/60 px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Order ID</p>
          <p className="truncate font-mono text-sm font-medium text-foreground">{order.orderId}</p>
        </div>
        <OrderStatusBadge status={order.orderStatus} />
      </div>

      {showPaymentDetails ? (
        <dl className="grid gap-2 rounded-2xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Total charged</dt>
            <dd className="font-medium">{formatMoney(order.total)} USD</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {order.paidAt ? "Paid on" : "Order placed"}
            </dt>
            <dd className="font-medium">
              {formatDateTime(order.paidAt ?? order.createdAt)}
            </dd>
          </div>
        </dl>
      ) : null}

      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
        {order.items.map((item) => (
          <li key={item.productId} className="flex items-center gap-3 p-3">
            <Link
              href={`/product/${item.slug}`}
              className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted"
              aria-label={`View ${item.name}`}
            >
              <Image
                src={item.thumbnail}
                alt=""
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                <Link href={`/product/${item.slug}`} className="hover:text-brand">
                  {item.name}
                </Link>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.fileType.toUpperCase()} &middot; {formatFileSize(item.fileSize)}
              </p>
              <p className="mt-1 text-sm font-medium">{formatMoney(item.finalAmount)}</p>
            </div>
            {isOrderPaid(order) ? (
              <DownloadButton
                orderId={order.orderId}
                productId={item.productId}
                productName={item.name}
                className="shrink-0"
              />
            ) : null}
          </li>
        ))}
      </ul>

      <dl className="space-y-1.5 px-1 text-sm">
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
    </div>
  );
}

// ---------------------------------------------------------------- Success

type SuccessState =
  | { key: string; kind: "paid" | "pending" | "failed" | "cancelled"; order: BuyerOrder }
  | { key: string; kind: "error"; message: string };

export function PaymentSuccessView() {
  const orderId = useOrderIdParam();
  const [checkKey, setCheckKey] = useState(0);
  const [pollCount, setPollCount] = useState(0);
  const [state, setState] = useState<SuccessState | null>(null);
  const key = `${orderId}|${checkKey}`;

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;

    confirmStripePayment(orderId)
      .then((order) => {
        if (cancelled) return;
        if (isOrderPaid(order)) {
          // Paid and verified by the server: the local cart is no longer needed.
          clearCart();
          setState({ key, kind: "paid", order });
        } else if (order.orderStatus === "failed") {
          setState({ key, kind: "failed", order });
        } else if (order.orderStatus === "cancelled") {
          setState({ key, kind: "cancelled", order });
        } else {
          setState({ key, kind: "pending", order });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          key,
          kind: "error",
          message: getApiErrorMessage(
            error,
            "We couldn't confirm your payment with Stripe right now. Please try again.",
          ),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [orderId, key]);

  // While Stripe webhooks settle, re-check a few times automatically.
  const current = state?.key === key ? state : null;
  useEffect(() => {
    if (current?.kind !== "pending" || pollCount >= 6) return;
    const timer = setTimeout(() => {
      setPollCount((count) => count + 1);
      setCheckKey((value) => value + 1);
    }, 4000);
    return () => clearTimeout(timer);
  }, [current, pollCount]);

  if (!orderId) {
    return (
      <section className="container-page py-10 md:py-14">
        <StoreEmptyState
          icon={ReceiptText}
          title="Missing order reference"
          description="This payment result link doesn't include an order ID. Open My purchases to see the live status of your orders."
          action={
            <Button asChild>
              <Link href="/dashboard/buyer/purchases">View my purchases</Link>
            </Button>
          }
        />
      </section>
    );
  }

  if (!current) {
    return (
      <PaymentShell
        icon={<ShieldCheck className="size-6" />}
        tone="brand"
        eyebrow="Payment verification"
        title="Confirming your payment with Stripe"
        description="We're checking the Stripe Checkout Session against your order. This only takes a moment — please keep this page open."
      >
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-10 w-2/3 rounded-xl" />
        </div>
      </PaymentShell>
    );
  }

  if (current.kind === "error") {
    return (
      <PaymentShell
        icon={<AlertCircle className="size-6" />}
        tone="danger"
        eyebrow="Confirmation delayed"
        title="We couldn't verify the payment yet"
        description="No need to pay again. If Stripe already charged you, your order will update as soon as the webhook is confirmed."
      >
        <Alert variant="destructive">
          <AlertTitle>Verification error</AlertTitle>
          <AlertDescription>{current.message}</AlertDescription>
        </Alert>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => {
              setPollCount(0);
              setCheckKey((value) => value + 1);
            }}
          >
            <RefreshCw className="size-4" />
            Check again
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/buyer/purchases">View my purchases</Link>
          </Button>
        </div>
      </PaymentShell>
    );
  }

  if (current.kind === "paid") {
    const order = current.order;
    return (
      <PaymentShell
        icon={<CheckCircle2 className="size-7" />}
        tone="success"
        eyebrow="Payment confirmed"
        title="Thank you — your order is paid"
        description="Your payment was verified by the server and your files are ready. Secure download links are short-lived, and everything stays available in My purchases."
      >
        <OrderFactsCard order={order} showPaymentDetails />
        <div className="mt-5 rounded-2xl border border-border bg-background/60 px-4 py-3 text-xs leading-5 text-muted-foreground">
          Order {order.orderId} &middot; Paid {formatDateTime(order.paidAt)} &middot; Transaction{" "}
          <span className="font-mono text-foreground">{order.payment.transactionId}</span>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/dashboard/buyer/purchases">
              View my purchases
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/explore">Keep exploring</Link>
          </Button>
        </div>
      </PaymentShell>
    );
  }

  if (current.kind === "pending") {
    const order = current.order;
    return (
      <PaymentShell
        icon={<Clock3 className="size-7" />}
        tone="warning"
        eyebrow="Payment processing"
        title="Your payment is still being confirmed"
        description="Stripe hasn't marked this Checkout Session as paid yet. Paid checkouts usually settle within seconds via webhook — this page checks again automatically."
      >
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-secondary/60 px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">Order ID</p>
            <p className="font-mono text-sm font-medium">{order.orderId}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Amount</p>
            <p className="font-medium">{formatMoney(order.total)}</p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          {pollCount >= 6
            ? "Still waiting? You can safely leave this page — your order updates in My purchases as soon as Stripe confirms it."
            : `Checking again automatically (${pollCount + 1} of 6)…`}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            onClick={() => {
              setPollCount(0);
              setCheckKey((value) => value + 1);
            }}
          >
            <RefreshCw className="size-4" />
            Check again
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/buyer/purchases">View my purchases</Link>
          </Button>
        </div>
      </PaymentShell>
    );
  }

  if (current.kind === "failed" || current.kind === "cancelled") {
    const failed = current.kind === "failed";
    return (
      <PaymentShell
        icon={<XCircle className="size-7" />}
        tone="danger"
        eyebrow={failed ? "Payment failed" : "Checkout cancelled"}
        title={failed ? "Your payment didn't go through" : "This checkout did not complete"}
        description={
          failed
            ? "Stripe could not complete the payment, so your order is not paid and downloads stay locked."
            : "The checkout was cancelled before payment. You have not been charged for this order."
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button asChild>
            <Link href="/checkout">
              {failed ? "Try payment again" : "Return to checkout"}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/buyer/purchases">View my purchases</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/explore">Explore products</Link>
          </Button>
        </div>
      </PaymentShell>
    );
  }

  return null;
}

// ---------------------------------------------------------------- Failed

export function PaymentFailedView() {
  const orderId = useOrderIdParam();
  const router = useRouter();
  const [order, setOrder] = useState<BuyerOrder | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    getMyOrder(orderId)
      .then((result) => {
        if (cancelled) return;
        if (isOrderPaid(result)) {
          router.replace(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
          return;
        }
        setOrder(result);
      })
      .catch(() => {
        // The page still renders the generic failure state without order details.
      });
    return () => {
      cancelled = true;
    };
  }, [orderId, router]);

  return (
    <PaymentShell
      icon={<XCircle className="size-7" />}
      tone="danger"
      eyebrow="Payment failed"
      title="Your payment didn't go through"
      description="Stripe declined or could not complete this payment. No access was unlocked for this order, and nothing was charged by PixelMart."
    >
      {order ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-secondary/60 px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Order ID</p>
              <p className="truncate font-mono text-sm font-medium">{order.orderId}</p>
            </div>
            <OrderStatusBadge status={order.orderStatus} />
          </div>
          <dl className="grid gap-2 rounded-2xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Order total</dt>
              <dd className="font-medium">{formatMoney(order.total)} USD</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Payment gateway</dt>
              <dd className="font-medium capitalize">{order.payment.gateway}</dd>
            </div>
          </dl>
          {order.payment.failureReason ? (
            <p className="text-xs leading-5 text-muted-foreground">
              Details from Stripe: {order.payment.failureReason}
            </p>
          ) : null}
        </div>
      ) : null}

      <p className="mt-4 rounded-2xl bg-secondary/60 p-3 text-xs leading-5 text-muted-foreground">
        Your cart is still saved. You can start a fresh secure checkout whenever you&apos;re ready
        — a paid order is only ever created once Stripe confirms the payment.
      </p>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/checkout">
            Try payment again
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/cart">Back to cart</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/dashboard/buyer/purchases">View my purchases</Link>
        </Button>
      </div>
    </PaymentShell>
  );
}

// ---------------------------------------------------------------- Cancelled

export function PaymentCancelledView() {
  const orderId = useOrderIdParam();
  const router = useRouter();
  const [order, setOrder] = useState<BuyerOrder | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    cancelOrder(orderId)
      .then((result) => {
        if (cancelled) return;
        if (isOrderPaid(result)) {
          clearCart();
          router.replace(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
          return;
        }
        setOrder(result);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        // A paid order can't be cancelled: send the buyer to the success view.
        if (error instanceof ApiError && error.status === 409) {
          getMyOrder(orderId)
            .then((latest) => {
              if (cancelled) return;
              if (isOrderPaid(latest)) {
                clearCart();
                router.replace(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
              }
            })
            .catch(() => undefined);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [orderId, router]);

  return (
    <PaymentShell
      icon={<Ban className="size-6" />}
      tone="neutral"
      eyebrow="Checkout cancelled"
      title="Checkout was cancelled"
      description="No payment was taken and your order was not marked as paid. Your cart is still saved, so you can pick up right where you left off."
    >
      {order ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-secondary/60 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Order ID</p>
            <p className="truncate font-mono text-sm font-medium">{order.orderId}</p>
          </div>
          <OrderStatusBadge status={order.orderStatus} />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/checkout">
            Return to checkout
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/cart">Back to cart</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/dashboard/buyer/purchases">View my purchases</Link>
        </Button>
      </div>
    </PaymentShell>
  );
}

function PaymentSkeleton() {
  return (
    <section className="container-page py-10 md:py-16" aria-busy="true">
      <div className="surface-card mx-auto max-w-2xl space-y-4 p-8">
        <Skeleton className="mx-auto size-14 rounded-2xl" />
        <Skeleton className="mx-auto h-8 w-2/3" />
        <Skeleton className="mx-auto h-4 w-5/6" />
        <Skeleton className="mt-6 h-14 w-full rounded-2xl" />
        <Skeleton className="h-10 w-1/2 rounded-xl" />
      </div>
    </section>
  );
}

export { PaymentSkeleton };
