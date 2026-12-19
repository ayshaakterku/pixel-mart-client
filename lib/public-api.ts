import type {
  Category,
  HomeOverview,
  ProductSort,
  PublicCreatorProfile,
  PublicProduct,
  PublicReview,
} from "./catalog";
import { PRODUCT_FILE_TYPES } from "./catalog";
import type { PaginationMeta } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta & Record<string, unknown>;
};

export class PublicApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PublicApiError";
    this.status = status;
  }
}

type QueryValue = string | number | undefined | null;

function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

async function publicFetch<T>(path: string): Promise<ApiSuccess<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    throw new PublicApiError(0, "Cannot reach the PixelMart server. Please try again shortly.");
  }

  const payload = (await response.json().catch(() => null)) as
    | (ApiSuccess<T> & { message?: string })
    | null;

  if (!response.ok || !payload?.success) {
    throw new PublicApiError(
      response.status,
      payload?.message ?? "Something went wrong while loading the storefront.",
    );
  }

  return payload;
}

function fallbackMeta(meta: PaginationMeta | undefined, count: number): PaginationMeta {
  return (
    meta ?? {
      total: count,
      page: 1,
      limit: Math.max(count, 1),
      totalPages: 1,
    }
  );
}

export type PublicProductQuery = {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  rating?: string;
  fileType?: string;
  sort?: ProductSort;
  page?: number;
  limit?: number;
};

export type PublicProductList = {
  items: PublicProduct[];
  meta: PaginationMeta;
};

export type PublicProductComparison = {
  items: PublicProduct[];
  /** Requested ids that are missing or no longer approved. */
  missingIds: string[];
};

/** Server-side Explore query: approved products only, all filters combined. */
export async function getPublicProducts(
  query: PublicProductQuery = {},
): Promise<PublicProductList> {
  const response = await publicFetch<PublicProduct[]>(
    `/api/products${buildQuery({
      q: query.q,
      category: query.category,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      rating: query.rating,
      fileType: query.fileType,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function getPublicProduct(idOrSlug: string): Promise<PublicProduct> {
  const response = await publicFetch<{ product: PublicProduct }>(
    `/api/products/${encodeURIComponent(idOrSlug)}`,
  );
  return response.data.product;
}

/** Approved products for the side-by-side comparison page, in requested order. */
export async function getPublicProductsCompare(
  ids: readonly string[],
): Promise<PublicProductComparison> {
  if (ids.length === 0) return { items: [], missingIds: [] };
  const response = await publicFetch<PublicProductComparison>(
    `/api/products/compare?ids=${encodeURIComponent(ids.join(","))}`,
  );
  return response.data;
}

export async function getPublicCategories(): Promise<Category[]> {
  const response = await publicFetch<Category[]>("/api/categories");
  return response.data;
}

export async function getHomeOverview(): Promise<HomeOverview> {
  const response = await publicFetch<HomeOverview>("/api/home");
  return response.data;
}

export async function getPublicProductReviews(
  idOrSlug: string,
  query: { page?: number; limit?: number } = {},
): Promise<{ items: PublicReview[]; meta: PaginationMeta }> {
  const response = await publicFetch<PublicReview[]>(
    `/api/products/${encodeURIComponent(idOrSlug)}/reviews${buildQuery({
      page: query.page,
      limit: query.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function getPublicCreator(id: string): Promise<PublicCreatorProfile> {
  const response = await publicFetch<PublicCreatorProfile>(
    `/api/creators/${encodeURIComponent(id)}`,
  );
  return response.data;
}

export function isProductFileType(value: string): boolean {
  return (PRODUCT_FILE_TYPES as readonly string[]).includes(value);
}
