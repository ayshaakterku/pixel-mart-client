import { Badge } from "@/components/ui/badge";
import {
  PRODUCT_STATUS_LABELS,
  SELLER_APPLICATION_STATUS_LABELS,
  type ProductStatus,
  type SellerApplicationStatus,
} from "@/lib/catalog";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/orders";
import { roleLabels } from "@/lib/site";
import type { UserRole, UserStatus } from "@/lib/types";

type BadgeVariant = "default" | "brand" | "warning" | "success" | "destructive" | "secondary";

const productVariants: Record<ProductStatus, BadgeVariant> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
  archived: "secondary",
};

const applicationVariants: Record<SellerApplicationStatus, BadgeVariant> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

const orderVariants: Record<OrderStatus, BadgeVariant> = {
  pending: "warning",
  paid: "success",
  failed: "destructive",
  cancelled: "secondary",
};

const paymentVariants: Record<PaymentStatus, BadgeVariant> = {
  pending: "warning",
  paid: "success",
  failed: "destructive",
  cancelled: "secondary",
};

const roleVariants: Record<UserRole, BadgeVariant> = {
  admin: "default",
  seller: "brand",
  buyer: "secondary",
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return <Badge variant={productVariants[status]}>{PRODUCT_STATUS_LABELS[status]}</Badge>;
}

export function SellerApplicationStatusBadge({ status }: { status: SellerApplicationStatus }) {
  return (
    <Badge variant={applicationVariants[status]}>
      {SELLER_APPLICATION_STATUS_LABELS[status]}
    </Badge>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={orderVariants[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge variant={paymentVariants[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>;
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  return <Badge variant={roleVariants[role]}>{roleLabels[role]}</Badge>;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge variant={status === "active" ? "success" : "destructive"}>
      {status === "active" ? "Active" : "Blocked"}
    </Badge>
  );
}
