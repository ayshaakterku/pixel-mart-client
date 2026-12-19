"use client";

import { MessageSquare, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadError, TableSkeleton } from "@/components/dashboard/feedback";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { StarRating } from "@/components/store/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { getApiErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/catalog";
import type {
  SellerProductOption,
  SellerReviewItem,
  SellerReviewSummary,
} from "@/lib/dashboard";
import { getSellerReviews } from "@/lib/dashboard-api";
import type { PaginationMeta } from "@/lib/types";

const PAGE_LIMIT = 8;

export function SellerReviewsView() {
  const [productFilter, setProductFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [products, setProducts] = useState<SellerProductOption[]>([]);
  const [result, setResult] = useState<{
    key: string;
    items: SellerReviewItem[];
    meta: PaginationMeta;
    summary: SellerReviewSummary;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  const queryKey = `${productFilter}|${ratingFilter}|${page}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;
    const key = `${productFilter}|${ratingFilter}|${page}|${reloadKey}`;

    getSellerReviews({
      productId: productFilter === "all" ? undefined : productFilter,
      rating: ratingFilter === "all" ? undefined : Number(ratingFilter),
      page,
      limit: PAGE_LIMIT,
    })
      .then((response) => {
        if (cancelled) return;
        setProducts(response.products);
        setResult({
          key,
          items: response.items,
          meta: response.meta,
          summary: response.summary,
        });
        setErrorState(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorState({
          key,
          message: getApiErrorMessage(error, "Could not load product reviews."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [productFilter, ratingFilter, page, reloadKey]);

  const isCurrent = result?.key === queryKey;
  const isError = errorState?.key === queryKey;
  const loading = !isCurrent && !isError;
  const items = isCurrent && result ? result.items : [];
  const meta = isCurrent && result ? result.meta : null;
  const summary = isCurrent && result ? result.summary : null;
  const hasFilters = productFilter !== "all" || ratingFilter !== "all";

  function handleProductChange(value: string) {
    setProductFilter(value);
    setPage(1);
  }

  function handleRatingChange(value: string) {
    setRatingFilter(value);
    setPage(1);
  }

  function clearFilters() {
    setProductFilter("all");
    setRatingFilter("all");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller"
        title="Reviews"
        description="Verified reviews left by buyers of your paid products. This view is read-only; only buyers can edit or delete their own reviews, and only admins can moderate them."
      />

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="seller-review-product" className="text-xs text-muted-foreground">
                Product
              </Label>
              <Select value={productFilter} onValueChange={handleProductChange}>
                <SelectTrigger id="seller-review-product" className="w-full sm:w-56">
                  <SelectValue placeholder="All products" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All products</SelectItem>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="seller-review-rating" className="text-xs text-muted-foreground">
                Rating
              </Label>
              <Select value={ratingFilter} onValueChange={handleRatingChange}>
                <SelectTrigger id="seller-review-rating" className="w-full sm:w-40">
                  <SelectValue placeholder="All ratings" />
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
            {hasFilters ? (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              <MessageSquare className="size-3" />
              {summary ? `${summary.total} ${summary.total === 1 ? "review" : "reviews"}` : "…"}
            </Badge>
            <Badge variant="warning">
              <Star className="size-3 fill-current" />
              {summary && summary.total > 0 ? `${summary.averageRating.toFixed(2)} average` : "No rating"}
            </Badge>
            <Badge variant="outline">Read-only</Badge>
          </div>
        </div>

        {isError ? (
          <LoadError
            message={errorState?.message ?? "Could not load product reviews."}
            onRetry={() => {
              setErrorState(null);
              setReloadKey((value) => value + 1);
            }}
          />
        ) : loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={MessageSquare}
              title="No reviews match these filters"
              description="Try another product or rating, or clear the filters to see every review."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="No reviews yet"
              description="When a buyer reviews one of your products after a paid purchase, it appears here for you to read."
              action={
                <Button variant="outline" asChild>
                  <Link href="/dashboard/seller/products">View my products</Link>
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
                    <TableHead>Product</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Comment</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell className="max-w-[240px]">
                        {review.product ? (
                          <div className="flex items-center gap-3">
                            <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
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
                          <span className="text-sm text-muted-foreground">Product unavailable</span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">
                        {review.buyer?.name ?? "PixelMart buyer"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <StarRating rating={review.rating} size="sm" />
                          <span className="text-xs font-medium tabular-nums text-muted-foreground">
                            {review.rating}/5
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[340px]">
                        <p className="line-clamp-3 text-sm leading-relaxed text-foreground/90">
                          {review.comment}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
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
    </div>
  );
}
