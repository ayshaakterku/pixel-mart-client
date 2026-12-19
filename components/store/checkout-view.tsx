"use client";

import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Loader2,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import { useCartItems } from "@/lib/cart";
import { formatFileSize, formatMoney } from "@/lib/catalog";
import type { OrderQuote } from "@/lib/orders";
import { createOrderCheckout, quoteOrder } from "@/lib/orders-api";
import { useIsClient } from "@/lib/use-is-client";

type QuoteState =
  | { key: string; quote: OrderQuote }
  | { key: string; error: string };

export function CheckoutView() {
  const { user } = useAuth();
  const hydrated = useIsClient();
  const cart = useCartItems();
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<QuoteState | null>(null);
  const [paying, setPaying] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const productIds = useMemo(() => cart.map((item) => item.productId), [cart]);
  const quoteKey = `${productIds.join(",")}|${reloadKey}`;

  useEffect(() => {
    if (!hydrated || productIds.length === 0) return;

    let cancelled = false;
    quoteOrder(productIds)
      .then((quote) => {
        if (cancelled) return;
        setState({ key: quoteKey, quote });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          key: quoteKey,
          error: getApiErrorMessage(
            error,
            "We could not validate your cart against current prices. Please try again.",
          ),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, productIds, quoteKey]);

  const current = state?.key === quoteKey ? state : null;
  const quote = current && "quote" in current ? current.quote : null;
  const quoteError = current && "error" in current ? current.error : null;
  const loadingQuote = hydrated && productIds.length > 0 && current === null;

  async function handleCheckout() {
    if (paying || productIds.length === 0) return;
    setCheckoutError(null);
    setPaying(true);
    try {
      const result = await createOrderCheckout(productIds);
      if (!result.checkoutUrl) {
        throw new Error("Stripe did not return a checkout page.");
      }
      window.location.assign(result.checkoutUrl);
    } catch (error) {
      setCheckoutError(
        getApiErrorMessage(
          error,
          "Stripe Checkout could not be started. Please try again in a moment.",
        ),
      );
      setPaying(false);
    }
  }

  return (
    <section className="container-page py-10 md:py-14">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Secure checkout</p>
          <h1 className="page-title">Checkout</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Review your server-verified order summary, then continue to Stripe&apos;s hosted
            checkout. Prices and discounts below come straight from the live catalog.
          </p>
        </div>
        <Button asChild variant="ghost" size="sm" className="w-fit">
          <Link href="/cart">
            <ArrowLeft className="size-4" />
            Back to cart
          </Link>
        </Button>
      </div>

      {!hydrated ? (
        <CheckoutSkeleton />
      ) : productIds.length === 0 ? (
        <StoreEmptyState
          icon={ShoppingBag}
          title="Nothing to check out yet"
          description="Your cart is empty, or it was just cleared after a completed purchase. Add a product to start a new checkout."
          action={
            <Button asChild>
              <Link href="/explore">
                Explore products
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          }
        />
      ) : quoteError ? (
        <div className="surface-card mx-auto max-w-2xl p-6 sm:p-8">
          <Alert variant="destructive">
            <AlertTitle>We couldn&apos;t prepare your order</AlertTitle>
            <AlertDescription>{quoteError}</AlertDescription>
          </Alert>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Nothing has been charged. Return to your cart to remove unavailable products, or try
            validating again.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button type="button" onClick={() => setReloadKey((value) => value + 1)}>
              <RefreshCw className="size-4" />
              Try again
            </Button>
            <Button asChild variant="outline">
              <Link href="/cart">Back to cart</Link>
            </Button>
          </div>
        </div>
      ) : loadingQuote || !quote ? (
        <CheckoutSkeleton />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="min-w-0 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {quote.items.length} {quote.items.length === 1 ? "product" : "products"} in this
                order
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-moss/12 px-2.5 py-1 text-xs font-medium text-moss">
                <ShieldCheck className="size-3.5" />
                Prices verified
              </span>
            </div>

            <ul className="space-y-4">
              {quote.items.map((item) => {
                const hasDiscount =
                  item.discountPrice !== null && item.discountPrice < item.price;
                return (
                  <li
                    key={item.productId}
                    className="surface-card flex flex-col gap-4 p-4 sm:flex-row"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-36"
                      aria-label={`View ${item.name}`}
                    >
                      <Image
                        src={item.thumbnail}
                        alt=""
                        fill
                        unoptimized
                        sizes="(min-width: 640px) 144px, 100vw"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="min-w-0">
                        <h2 className="text-base leading-snug font-semibold text-foreground">
                          <Link
                            href={`/product/${item.slug}`}
                            className="transition-colors hover:text-brand"
                          >
                            {item.name}
                          </Link>
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.fileType.toUpperCase()} &middot;{" "}
                          {formatFileSize(item.fileSize)} &middot; Digital download
                        </p>
                      </div>
                      <div className="mt-auto flex flex-wrap items-end justify-between gap-2">
                        <span className="text-xs text-muted-foreground">Quantity 1</span>
                        <div className="flex flex-wrap items-baseline gap-2">
                          {hasDiscount ? (
                            <span className="text-sm text-muted-foreground line-through">
                              {formatMoney(item.price)}
                            </span>
                          ) : null}
                          <span className="font-display text-xl font-semibold tracking-tight">
                            {formatMoney(item.finalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="lg:sticky lg:top-24">
            <section aria-labelledby="checkout-summary-heading" className="surface-card p-6">
              <h2
                id="checkout-summary-heading"
                className="font-display text-2xl font-semibold tracking-tight"
              >
                Order summary
              </h2>
              {user ? (
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  Receipt and library access for {user.email}
                </p>
              ) : null}

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-medium">{formatMoney(quote.subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Discount</dt>
                  <dd className={quote.discount > 0 ? "font-medium text-moss" : "font-medium"}>
                    {quote.discount > 0 ? `-${formatMoney(quote.discount)}` : formatMoney(0)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                  <dt className="font-semibold text-foreground">Final amount</dt>
                  <dd className="font-display text-2xl font-semibold tracking-tight">
                    {formatMoney(quote.total)}
                  </dd>
                </div>
              </dl>

              {checkoutError ? (
                <Alert variant="destructive" className="mt-4">
                  <AlertTitle>Checkout didn&apos;t start</AlertTitle>
                  <AlertDescription>{checkoutError}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                type="button"
                size="lg"
                className="mt-5 w-full"
                disabled={paying}
                onClick={() => void handleCheckout()}
              >
                {paying ? (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <CreditCard aria-hidden="true" className="size-4" />
                )}
                {paying ? "Opening Stripe Checkout…" : `Pay ${formatMoney(quote.total)} with Stripe`}
              </Button>

              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <LockKeyhole aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-moss" />
                You&apos;ll finish payment on Stripe&apos;s secure hosted page. PixelMart never sees
                or stores card details, and payment is confirmed only after the server verifies the
                Stripe session.
              </p>

              <p className="mt-3 rounded-xl bg-secondary/60 p-3 text-xs leading-5 text-muted-foreground">
                Payments run in Stripe test mode. Use test card{" "}
                <span className="font-medium text-foreground">4242 4242 4242 4242</span> with any
                future expiry date and any CVC.
              </p>

              <Button asChild variant="outline" className="mt-3 w-full">
                <Link href="/cart">Back to cart</Link>
              </Button>
            </section>
          </aside>
        </div>
      )}
    </section>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]" aria-busy="true" aria-label="Validating order">
      <div className="space-y-4">
        {[0, 1].map((row) => (
          <div key={row} className="surface-card flex gap-4 p-4">
            <Skeleton className="aspect-[16/10] w-32 shrink-0 rounded-xl sm:w-36" />
            <div className="flex-1 space-y-3 py-1">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-5 w-24" />
            </div>
          </div>
        ))}
      </div>
      <div className="surface-card space-y-3 p-6">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-4 h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}
