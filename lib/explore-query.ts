import { PRODUCT_FILE_TYPES, PRODUCT_SORTS, type ProductSort } from "./catalog";

export const EXPLORE_PAGE_SIZE = 12;

export type ExploreFilters = {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  rating: string;
  fileType: string;
  sort: ProductSort;
  page: number;
};

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  q: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  rating: "",
  fileType: "",
  sort: "newest",
  page: 1,
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function isProductSort(value: string): value is ProductSort {
  return (PRODUCT_SORTS as readonly string[]).includes(value);
}

function isFileType(value: string): boolean {
  return (PRODUCT_FILE_TYPES as readonly string[]).includes(value);
}

const PRICE_PATTERN = /^\d{1,6}(?:\.\d{1,2})?$/;
const CATEGORY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RATING_PATTERN = /^[1-5](?:\.\d)?$/;

/** Normalise URL search params into safe Explore filters. Invalid values fall back to defaults. */
export function parseExploreParams(raw: RawSearchParams): ExploreFilters {
  const q = firstValue(raw.q).trim().slice(0, 100);
  const categoryRaw = firstValue(raw.category).trim().toLowerCase().slice(0, 60);
  const category = CATEGORY_PATTERN.test(categoryRaw) ? categoryRaw : "";

  let minPrice = firstValue(raw.minPrice).trim();
  let maxPrice = firstValue(raw.maxPrice).trim();
  if (!PRICE_PATTERN.test(minPrice)) minPrice = "";
  if (!PRICE_PATTERN.test(maxPrice)) maxPrice = "";
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const ratingRaw = firstValue(raw.rating).trim();
  const rating = RATING_PATTERN.test(ratingRaw) ? ratingRaw : "";

  const fileTypeRaw = firstValue(raw.fileType).trim().toLowerCase();
  const fileType = isFileType(fileTypeRaw) ? fileTypeRaw : "";

  const sortRaw = firstValue(raw.sort).trim();
  const sort: ProductSort = isProductSort(sortRaw) ? sortRaw : "newest";

  const pageRaw = Number.parseInt(firstValue(raw.page), 10);
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.min(pageRaw, 10_000) : 1;

  return { q, category, minPrice, maxPrice, rating, fileType, sort, page };
}

/** Build the canonical Explore URL query. Defaults are omitted to keep URLs clean. */
export function buildExploreSearchParams(filters: Partial<ExploreFilters>): URLSearchParams {
  const params = new URLSearchParams();
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
  if (filters.rating) params.set("rating", filters.rating);
  if (filters.fileType) params.set("fileType", filters.fileType);
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params;
}

export function exploreHref(filters: Partial<ExploreFilters>): string {
  const query = buildExploreSearchParams(filters).toString();
  return query ? `/explore?${query}` : "/explore";
}

export function hasActiveExploreFilters(filters: ExploreFilters): boolean {
  return Boolean(
    filters.q ||
      filters.category ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.rating ||
      filters.fileType ||
      filters.sort !== "newest",
  );
}

export function hasActiveFacetFilters(filters: ExploreFilters): boolean {
  return Boolean(
    filters.category ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.rating ||
      filters.fileType ||
      filters.sort !== "newest",
  );
}
