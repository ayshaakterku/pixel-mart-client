import { Badge } from "@/components/ui/badge";
import {
  PRODUCT_STATUS_LABELS,
  SELLER_APPLICATION_STATUS_LABELS,
  type ProductStatus,
  type SellerApplicationStatus,
} from "@/lib/catalog";

type BadgeVariant = "warning" | "success" | "destructive" | "secondary";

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
