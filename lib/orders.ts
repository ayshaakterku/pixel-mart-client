import type { ProductFileType } from "./catalog";

export const ORDER_STATUSES = ["pending", "paid", "failed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["pending", "paid", "failed", "cancelled"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending payment",
  paid: "Paid",
  failed: "Payment failed",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  cancelled: "Cancelled",
};

export type OrderItem = {
  productId: string;
  sellerId: string;
  name: string;
  slug: string;
  thumbnail: string;
  fileType: ProductFileType;
  fileSize: number;
  /** Unit regular price in integer USD cents. */
  price: number;
  /** Unit discounted price in integer USD cents, or null. */
  discountPrice: number | null;
  quantity: 1;
  subtotal: number;
  discount: number;
  /** Effective price paid for this item in integer USD cents. */
  finalAmount: number;
  lastDownloadedAt: string | null;
};

export type BuyerOrder = {
  id: string;
  orderId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: "usd";
  payment: {
    gateway: "stripe";
    transactionId: string;
    status: PaymentStatus;
    amount: number;
    currency: "usd";
    validatedAt: string | null;
    /** Present only while the order is still waiting for payment. */
    gatewayPageUrl: string | null;
    failureReason: string | null;
  };
  orderStatus: OrderStatus;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OrderQuote = {
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: "usd";
};

export type CheckoutResponse = {
  order: BuyerOrder;
  checkoutUrl: string;
};

export type DownloadUrlResponse = {
  downloadUrl: string;
  expiresInSeconds: number;
  fileName: string;
  orderId: string;
  productId: string;
};

export function isOrderPaid(order: Pick<BuyerOrder, "orderStatus" | "payment"> | null | undefined) {
  return Boolean(order && order.orderStatus === "paid" && order.payment.status === "paid");
}
