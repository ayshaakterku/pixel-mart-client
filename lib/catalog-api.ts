import { apiFetch } from "./api";
import type {
  AdminProduct,
  AdminSellerApplication,
  Category,
  CreateProductPayload,
  ProductStatus,
  SellerApplication,
  SellerApplicationInput,
  SellerApplicationStatus,
  SellerProduct,
  UpdateProductPayload,
} from "./catalog";
import type { PaginationMeta as Meta } from "./types";

export type PaginatedResult<T> = {
  items: T[];
  meta: Meta;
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

function fallbackMeta(meta: Meta | undefined, count: number): Meta {
  return (
    meta ?? {
      total: count,
      page: 1,
      limit: Math.max(count, 1),
      totalPages: 1,
    }
  );
}

// ---------------------------------------------------------------- Categories

export async function getCategories(): Promise<Category[]> {
  const response = await apiFetch<Category[]>("/api/categories", { auth: false });
  return response.data;
}

export async function getAdminCategories(): Promise<Category[]> {
  const response = await apiFetch<Category[]>("/api/admin/categories");
  return response.data;
}

export type CategoryInput = {
  name: string;
  slug?: string;
  isActive?: boolean;
};

export async function createCategory(input: CategoryInput): Promise<Category> {
  const response = await apiFetch<{ category: Category }>("/api/admin/categories", {
    method: "POST",
    body: input,
  });
  return response.data.category;
}

export async function updateCategory(
  id: string,
  input: Partial<CategoryInput>,
): Promise<Category> {
  const response = await apiFetch<{ category: Category }>(`/api/admin/categories/${id}`, {
    method: "PATCH",
    body: input,
  });
  return response.data.category;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/api/admin/categories/${id}`, { method: "DELETE" });
}

// --------------------------------------------------------- Seller applications

export async function getMySellerApplication(): Promise<SellerApplication | null> {
  const response = await apiFetch<{ application: SellerApplication | null }>(
    "/api/seller-applications/me",
  );
  return response.data.application;
}

export async function submitSellerApplication(
  input: SellerApplicationInput,
): Promise<SellerApplication> {
  const response = await apiFetch<{ application: SellerApplication }>("/api/seller-applications", {
    method: "POST",
    body: input,
  });
  return response.data.application;
}

export type AdminSellerApplicationQuery = {
  status?: SellerApplicationStatus | "all";
  q?: string;
  page?: number;
  limit?: number;
};

export async function getAdminSellerApplications(
  query: AdminSellerApplicationQuery = {},
): Promise<PaginatedResult<AdminSellerApplication>> {
  const status = query.status === "all" ? undefined : query.status;
  const response = await apiFetch<AdminSellerApplication[]>(
    `/api/admin/seller-applications${buildQuery({
      status,
      q: query.q,
      page: query.page,
      limit: query.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function approveSellerApplication(id: string): Promise<SellerApplication> {
  const response = await apiFetch<{ application: SellerApplication }>(
    `/api/admin/seller-applications/${id}/approve`,
    { method: "PATCH" },
  );
  return response.data.application;
}

export async function rejectSellerApplication(
  id: string,
  reason: string,
): Promise<SellerApplication> {
  const response = await apiFetch<{ application: SellerApplication }>(
    `/api/admin/seller-applications/${id}/reject`,
    { method: "PATCH", body: { reason } },
  );
  return response.data.application;
}

// ------------------------------------------------------------------- Products

export async function getMyProducts(
  query: { status?: ProductStatus | "all"; q?: string; page?: number; limit?: number } = {},
): Promise<PaginatedResult<SellerProduct>> {
  const status = query.status === "all" ? undefined : query.status;
  const response = await apiFetch<SellerProduct[]>(
    `/api/seller/products${buildQuery({
      status,
      q: query.q,
      page: query.page,
      limit: query.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function getMyProduct(id: string): Promise<SellerProduct> {
  const response = await apiFetch<{ product: SellerProduct }>(`/api/seller/products/${id}`);
  return response.data.product;
}

export async function createProduct(payload: CreateProductPayload): Promise<SellerProduct> {
  const response = await apiFetch<{ product: SellerProduct }>("/api/seller/products", {
    method: "POST",
    body: payload,
  });
  return response.data.product;
}

export async function updateProduct(
  id: string,
  payload: UpdateProductPayload,
): Promise<{ product: SellerProduct; resubmitted: boolean }> {
  const response = await apiFetch<{ product: SellerProduct; resubmitted: boolean }>(
    `/api/seller/products/${id}`,
    { method: "PATCH", body: payload },
  );
  return response.data;
}

export async function archiveMyProduct(id: string): Promise<SellerProduct> {
  const response = await apiFetch<{ product: SellerProduct }>(
    `/api/seller/products/${id}/archive`,
    { method: "POST" },
  );
  return response.data.product;
}

export async function restoreMyProduct(id: string): Promise<SellerProduct> {
  const response = await apiFetch<{ product: SellerProduct }>(
    `/api/seller/products/${id}/restore`,
    { method: "POST" },
  );
  return response.data.product;
}

export async function deleteMyProduct(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/api/seller/products/${id}`, { method: "DELETE" });
}

export async function getAdminProducts(
  query: { status?: ProductStatus | "all"; q?: string; page?: number; limit?: number } = {},
): Promise<PaginatedResult<AdminProduct>> {
  const status = query.status === "all" ? undefined : query.status;
  const response = await apiFetch<AdminProduct[]>(
    `/api/admin/products${buildQuery({
      status,
      q: query.q,
      page: query.page,
      limit: query.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function getAdminProduct(id: string): Promise<AdminProduct> {
  const response = await apiFetch<{ product: AdminProduct }>(`/api/admin/products/${id}`);
  return response.data.product;
}

export async function approveAdminProduct(id: string): Promise<AdminProduct> {
  const response = await apiFetch<{ product: AdminProduct }>(
    `/api/admin/products/${id}/approve`,
    { method: "PATCH" },
  );
  return response.data.product;
}

export async function rejectAdminProduct(id: string, reason: string): Promise<AdminProduct> {
  const response = await apiFetch<{ product: AdminProduct }>(
    `/api/admin/products/${id}/reject`,
    { method: "PATCH", body: { reason } },
  );
  return response.data.product;
}

export async function archiveAdminProduct(id: string): Promise<AdminProduct> {
  const response = await apiFetch<{ product: AdminProduct }>(
    `/api/admin/products/${id}/archive`,
    { method: "PATCH" },
  );
  return response.data.product;
}

export async function restoreAdminProduct(id: string): Promise<AdminProduct> {
  const response = await apiFetch<{ product: AdminProduct }>(
    `/api/admin/products/${id}/restore`,
    { method: "PATCH" },
  );
  return response.data.product;
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/api/admin/products/${id}`, { method: "DELETE" });
}
