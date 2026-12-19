import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { BuyerWishlistView } from "@/components/buyer/buyer-wishlist-view";

export const metadata: Metadata = {
  title: "My wishlist",
  description: "Approved PixelMart products you saved for later from your buyer account.",
};

export default function BuyerWishlistPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <BuyerWishlistView />
    </AuthGuard>
  );
}
