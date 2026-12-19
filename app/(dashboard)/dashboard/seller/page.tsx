import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SellerDashboardView } from "@/components/seller/seller-dashboard-view";

export const metadata: Metadata = {
  title: "Seller dashboard",
  description: "Track products, sales, earnings and ratings for your PixelMart store.",
};

export default function SellerDashboardPage() {
  return (
    <AuthGuard allow={["seller"]}>
      <SellerDashboardView />
    </AuthGuard>
  );
}
