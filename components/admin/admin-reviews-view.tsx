"use client";

import { Eye, MessageSquare, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError, TableSkeleton } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { ReasonDialog } from "@/components/dashboard/reason-dialog";
import { StarRating } from "@/components/store/star-rating";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { formatDateTime } from "@/lib/catalog";
import type { AdminReview } from "@/lib/dashboard";
import {
  getAdminReviews,
  removeAdminReview,
  type AdminReviewStatusFilter,
} from "@/lib/dashboard-api";
import type { PaginationMeta } from "@/lib/types";

const PAGE_LIMIT = 10;

const statusTabs: { value: AdminReviewStatusFilter; label: string }[] = [
  { value: "active", label: "Published" },
  { value: "removed", label: "Removed" },
  { value: "all", label: "All" },
];

function ReviewDetailsDialog({
  review,
  onOpenChange,
}: {
  review: AdminReview | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={review !== null} onOpenChange={(next) => (!next ? onOpenChange(false) : undefined)}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        {review ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl font-semibold tracking-tight">
                Review details
              </DialogTitle>
              <DialogDescription>
                Submitted {formatDateTime(review.createdAt)}
                {review.updatedAt !== review.createdAt
                  ? ` · Edited ${formatDateTime(review.updatedAt)}`
                  : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center gap-2">
              {review.isDeleted ? (
                <Badge variant="destructive">Removed by moderation</Badge>
              ) : (
                <Badge variant="success">Published</Badge>
              )}
              <StarRating rating={review.rating} size="sm" showValue />
            </div>

            <dl className="grid gap-3 rounded-2xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Reviewer</dt>
                <dd className="mt-0.5 font-medium">{review.buyer?.name ?? "Unknown buyer"}</dd>
                <dd className="text-xs text-muted-foreground">{review.buyer?.email ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Product</dt>
                <dd className="mt-0.5 font-medium">
                  {review.product ? (
                    <Link
                      href={`/product/${review.product.slug}`}
                      className="transition-colors hover:text-brand"
                    >
                      {review.product.name}
                    </Link>
                  ) : (
                    "Product unavailable"
                  )}
                </dd>
                <dd className="font-mono text-[11px] text-muted-foreground">
                  {review.productId}
                </dd>
              </div>
            </dl>

            <div className="rounded-2xl border border-border bg-background/60 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Comment
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{review.comment}</p>
            </div>

            {review.isDeleted ? (
              <div className="space-y-2 rounded-2xl border border-destructive/25 bg-destructive/6 p-4 text-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-destructive">
                  Moderation record
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed">
                  {review.moderationReason || "No reason recorded"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Removed {review.moderatedAt ? formatDateTime(review.moderatedAt) : "—"}
                  {review.moderatedBy ? ` · Admin ${review.moderatedBy}` : ""}
                </p>
              </div>
            ) : null}

            <p className="rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
              Removing a review soft-deletes it with a required moderation reason and recalculates
              the product&apos;s average rating. The record stays available here for audit.
            </p>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function AdminReviewsView() {
  const [statusFilter, setStatusFilter] = useState<AdminReviewStatusFilter>("active");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<{
    key: string;
    items: AdminReview[];
    meta: PaginationMeta;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  const [detailsReview, setDetailsReview] = useState<AdminReview | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminReview | null>(null);

  const queryKey = `${statusFilter}|${ratingFilter}|${debouncedSearch}|${page}|${reloadKey}`;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const key = `${statusFilter}|${ratingFilter}|${debouncedSearch}|${page}|${reloadKey}`;

    getAdminReviews({
      status: statusFilter,
      rating: ratingFilter === "all" ? undefined : Number(ratingFilter),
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
          message: getApiErrorMessage(error, "Could not load reviews."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [statusFilter, ratingFilter, debouncedSearch, page, reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const meta = isCurrent && result ? result.meta : null;
  const searching = debouncedSearch !== "";
  const hasFilters = ratingFilter !== "all" || searching;

  function refreshAfterChange(leavesCurrentFilter: boolean) {
    if (leavesCurrentFilter && items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      setReloadKey((value) => value + 1);
    }
  }

  function clearFilters() {
    setRatingFilter("all");
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }

  async function handleRemoveReview(reason: string): Promise<boolean> {
    if (!removeTarget) return false;
    const target = removeTarget;
    try {
      await removeAdminReview(target.id, reason);
      toast.success("Review removed and product rating recalculated");
      if (detailsReview?.id === target.id) setDetailsReview(null);
      refreshAfterChange(statusFilter === "active");
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not remove this review."));
      return false;
    }
  }

  let emptyTitle = "No published reviews";
  let emptyDescription =
    "Verified buyer reviews will appear here as soon as they are submitted.";
  if (searching || ratingFilter !== "all") {
    emptyTitle = "No reviews match these filters";
    emptyDescription = "Try another rating or search term, or clear the filters.";
  } else if (statusFilter === "removed") {
    emptyTitle = "No removed reviews";
    emptyDescription =
      "Reviews removed with a moderation reason stay listed here for the audit trail.";
  } else if (statusFilter === "all") {
    emptyTitle = "No reviews yet";
    emptyDescription = "Buyer reviews from verified paid purchases will appear here.";
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin"
        title="Reviews"
        description="Moderate buyer reviews across the marketplace. Removal requires a clear reason, soft-deletes the review for audit and recalculates the product's average rating."
      />

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-end xl:justify-between">
          <Tabs
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as AdminReviewStatusFilter);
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

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="admin-review-rating" className="text-xs text-muted-foreground">
                Rating
              </Label>
              <Select
                value={ratingFilter}
                onValueChange={(value) => {
                  setRatingFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger id="admin-review-rating" className="w-full sm:w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ratings</SelectItem>
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <SelectItem key={rating} value={String(rating)}>
                      {rating} {rating === 1 ? "star" : "stars"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search reviewer, product, comment…"
                aria-label="Search reviews"
                className="pl-9"
              />
            </div>
          </div>
        </div>

        {isError ? (
          <LoadError
            message={errorState?.message ?? "Could not load reviews."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        ) : loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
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
              <Table className="min-w-[1040px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Reviewer</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Comment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell className="max-w-[180px]">
                        <p className="truncate text-sm font-medium">
                          {review.buyer?.name ?? "Unknown buyer"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {review.buyer?.email ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        {review.product ? (
                          <div className="flex items-center gap-2.5">
                            <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                              {review.product.thumbnail ? (
                                <Image
                                  src={review.product.thumbnail}
                                  alt=""
                                  fill
                                  unoptimized
                                  sizes="56px"
                                  className="object-cover"
                                />
                              ) : null}
                            </div>
                            <Link
                              href={`/product/${review.product.slug}`}
                              className="truncate text-sm font-medium transition-colors hover:text-brand"
                            >
                              {review.product.name}
                            </Link>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">Unavailable</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <StarRating rating={review.rating} size="sm" />
                          <span className="text-xs font-medium tabular-nums text-muted-foreground">
                            {review.rating}/5
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[280px]">
                        <p className="line-clamp-2 text-sm leading-relaxed text-foreground/90">
                          {review.comment}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        {review.isDeleted ? (
                          <>
                            <Badge variant="destructive">Removed</Badge>
                            {review.moderationReason ? (
                              <p className="mt-1 line-clamp-2 text-xs leading-snug text-muted-foreground">
                                {review.moderationReason}
                              </p>
                            ) : null}
                          </>
                        ) : (
                          <Badge variant="success">Published</Badge>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDateTime(review.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View review by ${review.buyer?.name ?? "buyer"}`}
                            title="View details"
                            onClick={() => setDetailsReview(review)}
                          >
                            <Eye className="size-4" />
                          </Button>
                          {!review.isDeleted ? (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              aria-label={`Remove review by ${review.buyer?.name ?? "buyer"}`}
                              title="Remove with moderation reason"
                              onClick={() => setRemoveTarget(review)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          ) : null}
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

      <ReviewDetailsDialog
        review={detailsReview}
        onOpenChange={(open) => {
          if (!open) setDetailsReview(null);
        }}
      />

      <ReasonDialog
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title="Remove this review?"
        description={
          removeTarget
            ? `Remove the ${removeTarget.rating}-star review by ${removeTarget.buyer?.name ?? "this buyer"} for "${removeTarget.product?.name ?? "this product"}". The review is soft-deleted, hidden from the product page and the product rating is recalculated.`
            : ""
        }
        label="Moderation reason"
        placeholder="For example: Contains spam links and does not describe the purchased product."
        confirmLabel="Remove review"
        onSubmit={handleRemoveReview}
      />
    </div>
  );
}
