import { apiFetch } from "./api";
import type { PaginationMeta } from "./types";

export type MyReviewProductRef = {
  id: string;
  name: string;
  slug: string;
  thumbnail: string;
};

export type MyReview = {
  id: string;
  productId: string;
  product: MyReviewProductRef | null;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type ReviewEligibility = {
  canReview: boolean;
  hasPurchased: boolean;
  hasReview: boolean;
  review: MyReview | null;
  reason: string | null;
};

export type EligibleReviewProduct = {
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  price: number;
  orderId: string;
  purchasedAt: string;
};

export type ReviewInput = {
  rating: number;
  comment: string;
};

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export async function getMyReviews(params: {
  page?: number;
  limit?: number;
}): Promise<{ items: MyReview[]; meta: PaginationMeta }> {
  const response = await apiFetch<MyReview[]>(
    `/api/reviews/me${buildQuery({ page: params.page, limit: params.limit })}`,
  );
  const items = response.data;
  return {
    items,
    meta:
      response.meta ??
      {
        total: items.length,
        page: params.page ?? 1,
        limit: params.limit ?? items.length,
        totalPages: 1,
      },
  };
}

/** Paid products the buyer can still review (no review document yet). */
export async function getEligibleReviewProducts(): Promise<EligibleReviewProduct[]> {
  const response = await apiFetch<{ items: EligibleReviewProduct[] }>("/api/reviews/eligible");
  return response.data.items;
}

/** Review readiness for the signed-in buyer on one product. */
export async function getReviewEligibility(productId: string): Promise<ReviewEligibility> {
  const response = await apiFetch<{ eligibility: ReviewEligibility }>(
    `/api/reviews/eligibility${buildQuery({ productId })}`,
  );
  return response.data.eligibility;
}

export async function createReview(
  input: ReviewInput & { productId: string },
): Promise<MyReview> {
  const response = await apiFetch<{ review: MyReview }>("/api/reviews", {
    method: "POST",
    body: input,
  });
  return response.data.review;
}

export async function updateReview(reviewId: string, input: ReviewInput): Promise<MyReview> {
  const response = await apiFetch<{ review: MyReview }>(
    `/api/reviews/${encodeURIComponent(reviewId)}`,
    { method: "PATCH", body: input },
  );
  return response.data.review;
}

export async function deleteReview(
  reviewId: string,
): Promise<{ deleted: true; productId: string }> {
  const response = await apiFetch<{ deleted: true; productId: string }>(
    `/api/reviews/${encodeURIComponent(reviewId)}`,
    { method: "DELETE" },
  );
  return response.data;
}
