import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SellerReviewsView } from "@/components/seller/seller-reviews-view";

export const metadata: Metadata = {
  title: "Seller reviews",
  description: "Read verified buyer reviews for your published products.",
};

export default function SellerReviewsPage() {
  return (
    <AuthGuard allow={["seller"]}>
      <SellerReviewsView />
    </AuthGuard>
  );
}
