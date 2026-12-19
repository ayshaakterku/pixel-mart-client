import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { BuyerDashboardView } from "@/components/buyer/buyer-dashboard-view";

export const metadata: Metadata = {
  title: "Buyer dashboard",
  description: "Your purchases, downloads and reviews on PixelMart.",
};

export default function BuyerDashboardPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <BuyerDashboardView />
    </AuthGuard>
  );
}
