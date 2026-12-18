import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SellerProductsView } from "@/components/seller/seller-products-view";

export const metadata: Metadata = {
  title: "My products",
};

export default function SellerProductsPage() {
  return (
    <AuthGuard allow={["seller"]}>
      <SellerProductsView />
    </AuthGuard>
  );
}
