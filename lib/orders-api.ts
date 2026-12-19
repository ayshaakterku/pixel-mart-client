import { apiFetch } from "./api";
import type {
  BuyerOrder,
  CheckoutResponse,
  DownloadUrlResponse,
  OrderQuote,
  OrderStatus,
} from "./orders";
import type { PaginationMeta } from "./types";

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

/** Server-validated order summary for the checkout page (no order created). */
export async function quoteOrder(productIds: string[]): Promise<OrderQuote> {
  const response = await apiFetch<{ quote: OrderQuote }>("/api/orders/quote", {
    method: "POST",
    body: { productIds },
  });
  return response.data.quote;
}

/** Create a pending order from database prices and a hosted Stripe Checkout Session. */
export async function createOrderCheckout(productIds: string[]): Promise<CheckoutResponse> {
  const response = await apiFetch<CheckoutResponse>("/api/orders/checkout", {
    method: "POST",
    body: { productIds },
  });
  return response.data;
}

export async function getMyOrders(params: {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}): Promise<{ items: BuyerOrder[]; meta: PaginationMeta }> {
  const response = await apiFetch<BuyerOrder[]>(
    `/api/orders/mine${buildQuery({
      status: params.status,
      page: params.page,
      limit: params.limit,
    })}`,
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

export async function getMyOrder(orderId: string): Promise<BuyerOrder> {
  const response = await apiFetch<{ order: BuyerOrder }>(
    `/api/orders/${encodeURIComponent(orderId)}`,
  );
  return response.data.order;
}

export async function cancelOrder(orderId: string): Promise<BuyerOrder> {
  const response = await apiFetch<{ order: BuyerOrder }>(
    `/api/orders/${encodeURIComponent(orderId)}/cancel`,
    { method: "POST" },
  );
  return response.data.order;
}

/** Ask for a short-lived signed download URL for a paid order item. */
export async function createDownloadUrl(
  orderId: string,
  productId: string,
): Promise<DownloadUrlResponse> {
  const response = await apiFetch<DownloadUrlResponse>(
    `/api/orders/${encodeURIComponent(orderId)}/products/${encodeURIComponent(productId)}/download-url`,
    { method: "POST" },
  );
  return response.data;
}

/** Confirm a pending order's Stripe session on the success page (idempotent). */
export async function confirmStripePayment(orderId: string): Promise<BuyerOrder> {
  const response = await apiFetch<{ order: BuyerOrder }>("/api/payments/stripe/confirm", {
    method: "POST",
    body: { orderId },
  });
  return response.data.order;
}
