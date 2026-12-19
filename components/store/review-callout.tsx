"use client";

import { MessageSquare, Pencil, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { useAuth } from "@/components/providers/auth-provider";
import { StarRating } from "@/components/store/star-rating";
import { ReviewForm, type ReviewFormValues } from "@/components/store/review-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api";
import {
  createReview,
  deleteReview,
  getReviewEligibility,
  updateReview,
  type ReviewEligibility,
} from "@/lib/reviews-api";

type ReviewCalloutProps = {
  productId: string;
  productPath: string;
};

type EligibilityState =
  | { key: string; data: ReviewEligibility }
  | { key: string; error: string };

/**
 * Verified-purchase review panel on the product page.
 * Guests see a sign-in prompt; buyers with a paid order can write one review,
 * then edit or delete it here. All rules are enforced by the Express API.
 */
export function ReviewCallout({ productId, productPath }: ReviewCalloutProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const isBuyer = !isLoading && user?.role === "buyer";

  const [refreshKey, setRefreshKey] = useState(0);
  const [state, setState] = useState<EligibilityState | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const key = `${productId}|${refreshKey}`;

  useEffect(() => {
    if (!isBuyer) return;
    let cancelled = false;

    getReviewEligibility(productId)
      .then((data) => {
        if (!cancelled) setState({ key, data });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            key,
            error: getApiErrorMessage(error, "Could not check your review eligibility."),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isBuyer, key, productId]);

  function refreshEligibility() {
    setRefreshKey((value) => value + 1);
    router.refresh();
  }

  const current = state?.key === key ? state : null;
  const eligibility = current && "data" in current ? current.data : null;
  const errorMessage = current && "error" in current ? current.error : null;

  async function handleCreate(values: ReviewFormValues) {
    await createReview({ productId, rating: values.rating, comment: values.comment });
    toast.success("Review published. Thank you for sharing your experience.");
    refreshEligibility();
  }

  async function handleUpdate(values: ReviewFormValues) {
    if (!eligibility?.review) return;
    await updateReview(eligibility.review.id, {
      rating: values.rating,
      comment: values.comment,
    });
    toast.success("Review updated.");
    setEditing(false);
    refreshEligibility();
  }

  async function handleDelete() {
    if (!eligibility?.review) return;
    try {
      await deleteReview(eligibility.review.id);
      toast.success("Review deleted.");
      setConfirmDelete(false);
      setEditing(false);
      refreshEligibility();
    } catch (error) {
      setConfirmDelete(false);
      toast.error(getApiErrorMessage(error, "Could not delete your review. Please try again."));
    }
  }

  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/70 p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <MessageSquare aria-hidden="true" className="size-4 text-brand" />
        Verified reviews only
      </p>

      {isLoading ? (
        <div className="mt-3 space-y-2" aria-hidden="true">
          <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted" />
          <div className="h-4 w-1/2 animate-pulse rounded-full bg-muted" />
        </div>
      ) : !user ? (
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-muted-foreground">
            Only buyers with a paid order for this product can leave a review, one per buyer.
            Sign in to see whether this product is ready to review.
          </p>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href={`/login?next=${encodeURIComponent(productPath)}`}>
              Sign in to review
            </Link>
          </Button>
        </div>
      ) : user.role !== "buyer" ? (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Reviews are reserved for verified buyer accounts. Seller and admin accounts cannot post
          reviews, and sellers can never review their own products.
        </p>
      ) : errorMessage ? (
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-destructive">{errorMessage}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => {
              setState(null);
              setRefreshKey((value) => value + 1);
            }}
          >
            <RefreshCw className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : !eligibility ? (
        <div className="mt-4 space-y-2" aria-busy="true">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-9 w-36 rounded-xl" />
        </div>
      ) : eligibility.hasReview && eligibility.review ? (
        <div className="mt-3 space-y-3">
          {!editing ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">Your verified review</p>
                  <div className="mt-1">
                    <StarRating rating={eligibility.review.rating} size="sm" showValue />
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing(true)}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="destructive-outline"
                    size="sm"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
              <p className="rounded-xl bg-background/70 p-3 text-sm leading-7 whitespace-pre-line text-foreground/90">
                {eligibility.review.comment}
              </p>
              <p className="text-xs text-muted-foreground">
                One review per buyer per product. Your edits update the rating shown on this page.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-foreground">Edit your review</p>
              <ReviewForm
                key={eligibility.review.updatedAt}
                initialRating={eligibility.review.rating}
                initialComment={eligibility.review.comment}
                submitLabel="Save changes"
                onSubmit={handleUpdate}
                onCancel={() => setEditing(false)}
              />
            </>
          )}
        </div>
      ) : eligibility.canReview ? (
        <div className="mt-3 space-y-3">
          <p className="text-sm leading-6 text-muted-foreground">
            Your paid order is verified. Share a rating and a few words about what you built with
            this product.
          </p>
          <ReviewForm submitLabel="Publish review" onSubmit={handleCreate} />
        </div>
      ) : (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {eligibility.reason ??
            "Only buyers with a paid order for this product can leave a review, one per buyer."}
        </p>
      )}

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete your review?"
        description="Your review will be removed from this product page and the average rating will be recalculated. You can write a new review later."
        confirmLabel="Delete review"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
