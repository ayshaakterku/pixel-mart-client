"use client";

import {
  MessageSquare,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { StarRating } from "@/components/store/star-rating";
import { ReviewForm, type ReviewFormValues } from "@/components/store/review-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import { formatDate, formatDateTime, formatMoney } from "@/lib/catalog";
import {
  createReview,
  deleteReview,
  getEligibleReviewProducts,
  getMyReviews,
  updateReview,
  type EligibleReviewProduct,
  type MyReview,
} from "@/lib/reviews-api";
import type { PaginationMeta } from "@/lib/types";

const PAGE_LIMIT = 8;

type FormTarget =
  | { mode: "create"; product: EligibleReviewProduct }
  | { mode: "edit"; review: MyReview };

type EligibleState = {
  key: string;
  items?: EligibleReviewProduct[];
  error?: string;
};

type ReviewsState = {
  key: string;
  items?: MyReview[];
  meta?: PaginationMeta;
  error?: string;
};

export function BuyerReviewsView() {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [eligibleState, setEligibleState] = useState<EligibleState | null>(null);
  const [reviewsState, setReviewsState] = useState<ReviewsState | null>(null);
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MyReview | null>(null);

  const eligibleKey = `${reloadKey}`;
  const reviewsKey = `${page}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getEligibleReviewProducts()
      .then((items) => {
        if (!cancelled) setEligibleState({ key: eligibleKey, items });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setEligibleState({
            key: eligibleKey,
            error: getApiErrorMessage(error, "Could not load products waiting for a review."),
          });
        }
      });

    getMyReviews({ page, limit: PAGE_LIMIT })
      .then((result) => {
        if (!cancelled) {
          setReviewsState({
            key: reviewsKey,
            items: result.items,
            meta: result.meta,
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setReviewsState({
            key: reviewsKey,
            error: getApiErrorMessage(error, "Could not load your reviews."),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [eligibleKey, reviewsKey, page]);

  const eligibleCurrent = eligibleState?.key === eligibleKey ? eligibleState : null;
  const reviewsCurrent = reviewsState?.key === reviewsKey ? reviewsState : null;
  const eligibleLoading = eligibleCurrent === null;
  const reviewsLoading = reviewsCurrent === null;

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  async function handleCreate(values: ReviewFormValues) {
    if (formTarget?.mode !== "create") return;
    await createReview({
      productId: formTarget.product.productId,
      rating: values.rating,
      comment: values.comment,
    });
    toast.success("Review published. Thank you for sharing your experience.");
    setFormTarget(null);
    if (page !== 1) setPage(1);
    refresh();
  }

  async function handleUpdate(values: ReviewFormValues) {
    if (formTarget?.mode !== "edit") return;
    await updateReview(formTarget.review.id, {
      rating: values.rating,
      comment: values.comment,
    });
    toast.success("Review updated.");
    setFormTarget(null);
    refresh();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    try {
      await deleteReview(target.id);
      toast.success("Review deleted.");
      setDeleteTarget(null);
      if ((reviewsCurrent?.items?.length ?? 0) === 1 && page > 1) {
        setPage(page - 1);
      } else {
        refresh();
      }
    } catch (error) {
      setDeleteTarget(null);
      toast.error(getApiErrorMessage(error, "Could not delete the review. Please try again."));
    }
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer"
        title="My reviews"
        description="Share honest feedback on products you have paid for. Only buyers with a paid order can review; you can edit or delete your own review at any time, one per product."
      />

      {/* ------------------------------------------------ Ready to review */}
      <section aria-labelledby="ready-to-review" className="surface-card overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5">
          <h2 id="ready-to-review" className="font-display text-xl font-semibold tracking-tight">
            Ready to review
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Paid products that don&apos;t have your review yet. Published reviews appear on the
            product page marked as verified purchases.
          </p>
        </div>

        {eligibleLoading ? (
          <div className="space-y-3 p-4">
            {[0, 1].map((row) => (
              <div key={row} className="flex items-center gap-4 rounded-xl border border-border p-3">
                <Skeleton className="aspect-[16/10] w-24 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-9 w-28 rounded-xl" />
              </div>
            ))}
          </div>
        ) : eligibleCurrent?.error ? (
          <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
            <p className="text-sm text-destructive">{eligibleCurrent.error}</p>
            <Button variant="outline" size="sm" onClick={refresh}>
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : (eligibleCurrent?.items?.length ?? 0) === 0 ? (
          <div className="flex flex-col items-start gap-2 px-4 py-6 sm:flex-row sm:items-center sm:gap-3 sm:px-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Star aria-hidden="true" className="size-4" />
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Nothing waiting for a review. Buy a product, complete payment, and it will appear
              here so you can tell other buyers what you think.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {eligibleCurrent!.items!.map((item) => (
              <li
                key={item.productId}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5"
              >
                <Link
                  href={`/product/${item.slug}`}
                  className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-30"
                  aria-label={`View ${item.name}`}
                >
                  <Image
                    src={item.thumbnail}
                    alt=""
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 120px, 100vw"
                    className="object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    <Link href={`/product/${item.slug}`} className="hover:text-brand">
                      {item.name}
                    </Link>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Purchased {formatDate(item.purchasedAt)} &middot; Order{" "}
                    <span className="font-mono">{item.orderId}</span> &middot;{" "}
                    {formatMoney(item.price)}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="shrink-0"
                  onClick={() => setFormTarget({ mode: "create", product: item })}
                >
                  <Pencil className="size-3.5" />
                  Write review
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* --------------------------------------------- Published reviews */}
      <section aria-labelledby="published-reviews" className="surface-card overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5">
          <h2 id="published-reviews" className="font-display text-xl font-semibold tracking-tight">
            Your published reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Edits update the product&apos;s average rating right away. Deleting a review removes it
            from the product page and lets you review the product again later.
          </p>
        </div>

        {reviewsLoading ? (
          <div className="space-y-4 p-4 sm:p-5">
            {[0, 1].map((row) => (
              <div key={row} className="flex gap-4 rounded-xl border border-border p-3">
                <Skeleton className="aspect-[16/10] w-24 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : reviewsCurrent?.error ? (
          <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
            <p className="text-sm text-destructive">{reviewsCurrent.error}</p>
            <Button variant="outline" size="sm" onClick={refresh}>
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : (reviewsCurrent?.items?.length ?? 0) === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No reviews yet"
            description="When you review a product you bought, it appears here with options to edit or delete it."
          />
        ) : (
          <>
            <ul className="divide-y divide-border">
              {reviewsCurrent!.items!.map((review) => {
                const product = review.product;
                const edited = review.updatedAt !== review.createdAt;
                return (
                  <li key={review.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                    {product ? (
                      <Link
                        href={`/product/${product.slug}`}
                        className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-28"
                        aria-label={`View ${product.name}`}
                      >
                        <Image
                          src={product.thumbnail}
                          alt=""
                          fill
                          unoptimized
                          sizes="(min-width: 640px) 112px, 100vw"
                          className="object-cover"
                        />
                      </Link>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            {product ? (
                              <Link href={`/product/${product.slug}`} className="hover:text-brand">
                                {product.name}
                              </Link>
                            ) : (
                              "Product no longer listed"
                            )}
                          </p>
                          <div className="mt-1">
                            <StarRating rating={review.rating} size="sm" showValue />
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setFormTarget({ mode: "edit", review })}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="destructive-outline"
                            size="sm"
                            onClick={() => setDeleteTarget(review)}
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </Button>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-7 whitespace-pre-line text-foreground/90">
                        {review.comment}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Published {formatDateTime(review.createdAt)}
                        {edited ? ` · Edited ${formatDateTime(review.updatedAt)}` : ""}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {reviewsCurrent?.meta ? (
              <PaginationBar
                meta={reviewsCurrent.meta}
                onPageChange={setPage}
                disabled={reviewsLoading}
              />
            ) : null}
          </>
        )}
      </section>

      {/* --------------------------------------------------- Review form */}
      <Dialog
        open={formTarget !== null}
        onOpenChange={(open) => {
          if (!open) setFormTarget(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          {formTarget ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-semibold tracking-tight">
                  {formTarget.mode === "create" ? "Write a review" : "Edit your review"}
                </DialogTitle>
                <DialogDescription>
                  {formTarget.mode === "create"
                    ? `Verified purchase: ${formTarget.product.name}`
                    : `Update your review for ${
                        formTarget.review.product?.name ?? "this product"
                      }`}
                </DialogDescription>
              </DialogHeader>
              <ReviewForm
                key={
                  formTarget.mode === "create"
                    ? `create-${formTarget.product.productId}`
                    : `edit-${formTarget.review.id}-${formTarget.review.updatedAt}`
                }
                initialRating={
                  formTarget.mode === "edit" ? formTarget.review.rating : undefined
                }
                initialComment={
                  formTarget.mode === "edit" ? formTarget.review.comment : undefined
                }
                submitLabel={formTarget.mode === "create" ? "Publish review" : "Save changes"}
                onSubmit={formTarget.mode === "create" ? handleCreate : handleUpdate}
                onCancel={() => setFormTarget(null)}
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this review?"
        description={
          <span>
            Your review{deleteTarget?.product ? ` for ${deleteTarget.product.name}` : ""} will be
            removed from the product page and the product&apos;s rating will be recalculated. You
            can write a new review later.
          </span>
        }
        confirmLabel="Delete review"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
