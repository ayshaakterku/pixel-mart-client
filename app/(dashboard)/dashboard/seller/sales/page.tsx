import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SellerSalesView } from "@/components/seller/seller-sales-view";

export const metadata: Metadata = {
  title: "Seller sales",
  description: "Paid line items, gross sales, commission and net earnings for your store.",
};

export default function SellerSalesPage() {
  return (
    <AuthGuard allow={["seller"]}>
      <SellerSalesView />
    </AuthGuard>
  );
}
