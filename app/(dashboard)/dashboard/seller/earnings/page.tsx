import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SellerEarningsView } from "@/components/seller/seller-earnings-view";

export const metadata: Metadata = {
  title: "Seller earnings",
  description: "Gross sales, 10% platform commission and 90% net earnings history.",
};

export default function SellerEarningsPage() {
  return (
    <AuthGuard allow={["seller"]}>
      <SellerEarningsView />
    </AuthGuard>
  );
}
