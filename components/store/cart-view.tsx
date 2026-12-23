"use client";

import { ArrowRight, RefreshCw, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { StoreEmptyState } from "@/components/store/store-empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { clearCart, removeFromCart, useCartItems, type CartItem } from "@/lib/cart";
import { formatDate, formatMoney } from "@/lib/catalog";
import { useIsClient } from "@/lib/use-is-client";

function summaryFor(items: CartItem[]) {
  let subtotal = 0;
  let total = 0;
  for (const item of items) {
    const effective =
      item.discountPrice !== null && item.discountPrice < item.price
        ? item.discountPrice
        : item.price;
    subtotal += item.price;
    total += effective;
  }
  return { subtotal, discount: subtotal - total, total };
}

export function CartView() {
  const hydrated = useIsClient();
  const items = useCartItems();
  const [confirmClear, setConfirmClear] = useState(false);

  const summary = useMemo(() => summaryFor(items), [items]);

  function handleRemove(productId: string, name: string) {
    removeFromCart(productId);
    toast.success(`${name} removed from your cart.`);
  }

  async function handleClear() {
    clearCart();
    setConfirmClear(false);
    toast.success("Cart cleared.");
  }

  return (
    <section className="container-page py-10 md:py-14">
      <div className="mb-8 space-y-2">
        <p className="eyebrow">Your selection</p>
        <h1 className="page-title">Cart</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Digital products are delivered instantly, so every item is quantity one. Only signed-in
          buyer accounts can keep a cart and proceed to checkout. Prices shown here are a guide
          &mdash; the server recalculates your final order from the live catalog at checkout.
        </p>
      </div>

      {!hydrated ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {[0, 1].map((row) => (
              <div key={row} className="surface-card flex gap-4 p-4">
                <Skeleton className="aspect-[16/10] w-32 shrink-0 rounded-xl sm:w-40" />
                <div className="flex-1 space-y-3 py-1">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : items.length === 0 ? (
        <StoreEmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Browse the marketplace and add templates, UI kits, code, graphics or guides to your buyer cart. Only logged-in buyer accounts can add products and proceed to checkout."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/explore">
                  Explore products
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/buyer/purchases">My purchases</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {items.length} {items.length === 1 ? "product" : "products"} in your cart
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 className="size-4" />
                Clear cart
              </Button>
            </div>

            <ul className="space-y-4">
              {items.map((item) => {
                const hasDiscount = item.discountPrice !== null && item.discountPrice < item.price;
                const effective = hasDiscount ? item.discountPrice! : item.price;
                return (
                  <li key={item.productId} className="surface-card flex flex-col gap-4 p-4 sm:flex-row">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-40"
                      aria-label={`View ${item.name}`}
                    >
                      <Image
                        src={item.thumbnail}
                        alt=""
                        fill
                        unoptimized
                        sizes="(min-width: 640px) 160px, 100vw"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="text-base leading-snug font-semibold text-foreground">
                            <Link
                              href={`/product/${item.slug}`}
                              className="transition-colors hover:text-brand"
                            >
                              {item.name}
                            </Link>
                          </h2>
                          <p className="mt-1 text-sm text-muted-foreground">
                            by {item.sellerName ?? "PixelMart Creator"}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Remove ${item.name} from cart`}
                          title="Remove from cart"
                          onClick={() => handleRemove(item.productId, item.name)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-display text-xl font-semibold tracking-tight">
                            {formatMoney(effective)}
                          </span>
                          {hasDiscount ? (
                            <span className="text-sm text-muted-foreground line-through">
                              {formatMoney(item.price)}
                            </span>
                          ) : null}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          Added {formatDate(item.addedAt)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="lg:sticky lg:top-24">
            <section aria-labelledby="cart-summary-heading" className="surface-card p-6">
              <h2
                id="cart-summary-heading"
                className="font-display text-2xl font-semibold tracking-tight"
              >
                Order summary
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-medium">{formatMoney(summary.subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Discount</dt>
                  <dd className={summary.discount > 0 ? "font-medium text-moss" : "font-medium"}>
                    {summary.discount > 0 ? `-${formatMoney(summary.discount)}` : formatMoney(0)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                  <dt className="font-semibold text-foreground">Final amount</dt>
                  <dd className="font-display text-2xl font-semibold tracking-tight">
                    {formatMoney(summary.total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 flex items-start gap-2 rounded-xl bg-secondary/60 p-3 text-xs leading-5 text-muted-foreground">
                <RefreshCw aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-brand" />
                Checkout confirms these prices from the database before sending you to Stripe.
              </p>

              <Button asChild size="lg" className="mt-5 w-full">
                <Link href="/checkout">
                  Proceed to checkout
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="mt-2 w-full">
                <Link href="/explore">Continue shopping</Link>
              </Button>

              <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-moss" />
                Checkout is available only to signed-in buyer accounts. Payments are handled on
                Stripe&apos;s hosted checkout.
              </p>
            </section>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear your cart?"
        description="This removes every product from your local cart. Purchases you already paid for stay in your library."
        confirmLabel="Clear cart"
        variant="destructive"
        onConfirm={handleClear}
      />
    </section>
  );
}
