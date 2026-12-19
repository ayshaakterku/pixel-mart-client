import { apiFetch } from "./api";
import type {
  AdminDashboard,
  AdminOrder,
  AdminPayment,
  AdminPaymentValidationDetails,
  AdminReview,
  AdminUser,
  BuyerDashboard,
  SellerDashboard,
  SellerEarnings,
  SellerProductOption,
  SellerReviewItem,
  SellerReviewSummary,
  SellerSale,
  SellerEarningsSummary,
} from "./dashboard";
import type { OrderStatus } from "./orders";
import type { PaginationMeta, UserRole, UserStatus } from "./types";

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

// --------------------------------------------------------------------- Buyer

export async function getBuyerDashboard(): Promise<BuyerDashboard> {
  const response = await apiFetch<BuyerDashboard>("/api/buyer/dashboard");
  return response.data;
}

// -------------------------------------------------------------------- Seller

export async function getSellerDashboard(): Promise<SellerDashboard> {
  const response = await apiFetch<SellerDashboard>("/api/seller/dashboard");
  return response.data;
}

export async function getSellerSales(
  params: { page?: number; limit?: number } = {},
): Promise<{ items: SellerSale[]; meta: PaginationMeta; summary: SellerEarningsSummary }> {
  const response = await apiFetch<{
    items: SellerSale[];
    summary: SellerEarningsSummary;
  }>(`/api/seller/sales${buildQuery({ page: params.page, limit: params.limit })}`);
  const { items, summary } = response.data;
  return {
    items,
    summary,
    meta: fallbackMeta(response.meta, items.length),
  };
}

export async function getSellerEarnings(): Promise<SellerEarnings> {
  const response = await apiFetch<SellerEarnings>("/api/seller/earnings");
  return response.data;
}

export async function getSellerReviews(params: {
  productId?: string;
  rating?: number;
  page?: number;
  limit?: number;
}): Promise<{
  items: SellerReviewItem[];
  meta: PaginationMeta;
  summary: SellerReviewSummary;
  products: SellerProductOption[];
}> {
  const response = await apiFetch<{
    items: SellerReviewItem[];
    summary: SellerReviewSummary;
    products: SellerProductOption[];
  }>(
    `/api/seller/reviews${buildQuery({
      productId: params.productId,
      rating: params.rating,
      page: params.page,
      limit: params.limit,
    })}`,
  );
  const { items, summary, products } = response.data;
  return {
    items,
    summary,
    products,
    meta: fallbackMeta(response.meta, items.length),
  };
}

// --------------------------------------------------------------------- Admin

export async function getAdminDashboard(): Promise<AdminDashboard> {
  const response = await apiFetch<AdminDashboard>("/api/admin/dashboard");
  return response.data;
}

export async function getAdminUsers(
  params: {
    q?: string;
    role?: UserRole;
    status?: UserStatus;
    page?: number;
    limit?: number;
  } = {},
): Promise<{ items: AdminUser[]; meta: PaginationMeta }> {
  const response = await apiFetch<AdminUser[]>(
    `/api/admin/users${buildQuery({
      q: params.q,
      role: params.role,
      status: params.status,
      page: params.page,
      limit: params.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function changeAdminUserRole(
  id: string,
  role: UserRole,
): Promise<AdminUser> {
  const response = await apiFetch<{ user: AdminUser }>(
    `/api/admin/users/${encodeURIComponent(id)}/role`,
    { method: "PATCH", body: { role } },
  );
  return response.data.user;
}

export async function blockAdminUser(id: string): Promise<AdminUser> {
  const response = await apiFetch<{ user: AdminUser }>(
    `/api/admin/users/${encodeURIComponent(id)}/block`,
    { method: "PATCH" },
  );
  return response.data.user;
}

export async function unblockAdminUser(id: string): Promise<AdminUser> {
  const response = await apiFetch<{ user: AdminUser }>(
    `/api/admin/users/${encodeURIComponent(id)}/unblock`,
    { method: "PATCH" },
  );
  return response.data.user;
}

export async function getAdminOrders(
  params: {
    q?: string;
    status?: OrderStatus;
    page?: number;
    limit?: number;
  } = {},
): Promise<{ items: AdminOrder[]; meta: PaginationMeta }> {
  const response = await apiFetch<AdminOrder[]>(
    `/api/admin/orders${buildQuery({
      q: params.q,
      status: params.status,
      page: params.page,
      limit: params.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function getAdminPayments(
  params: {
    q?: string;
    status?: AdminPayment["status"];
    page?: number;
    limit?: number;
  } = {},
): Promise<{ items: AdminPayment[]; meta: PaginationMeta }> {
  const response = await apiFetch<AdminPayment[]>(
    `/api/admin/payments${buildQuery({
      q: params.q,
      status: params.status,
      page: params.page,
      limit: params.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export type AdminReviewStatusFilter = "active" | "removed" | "all";

export async function getAdminReviews(
  params: {
    q?: string;
    productId?: string;
    rating?: number;
    status?: AdminReviewStatusFilter;
    page?: number;
    limit?: number;
  } = {},
): Promise<{ items: AdminReview[]; meta: PaginationMeta }> {
  const response = await apiFetch<AdminReview[]>(
    `/api/admin/reviews${buildQuery({
      q: params.q,
      productId: params.productId,
      rating: params.rating,
      status: params.status,
      page: params.page,
      limit: params.limit,
    })}`,
  );
  return {
    items: response.data,
    meta: fallbackMeta(response.meta, response.data.length),
  };
}

export async function removeAdminReview(
  id: string,
  reason: string,
): Promise<{ deleted: true; id: string; productId: string }> {
  const response = await apiFetch<{ deleted: true; id: string; productId: string }>(
    `/api/admin/reviews/${encodeURIComponent(id)}/remove`,
    { method: "PATCH", body: { reason } },
  );
  return response.data;
}

export type { AdminPaymentValidationDetails };
