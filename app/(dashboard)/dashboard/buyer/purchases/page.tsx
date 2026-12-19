import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { BuyerPurchasesView } from "@/components/buyer/buyer-purchases-view";

export const metadata: Metadata = {
  title: "My purchases",
  description: "View your PixelMart orders, payment status and secure downloads.",
};

export default function BuyerPurchasesPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <BuyerPurchasesView />
    </AuthGuard>
  );
}
