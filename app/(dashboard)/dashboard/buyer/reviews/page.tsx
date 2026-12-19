import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { BuyerReviewsView } from "@/components/buyer/buyer-reviews-view";

export const metadata: Metadata = {
  title: "My reviews",
  description: "Write, edit and manage verified reviews for the PixelMart products you bought.",
};

export default function BuyerReviewsPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <BuyerReviewsView />
    </AuthGuard>
  );
}
