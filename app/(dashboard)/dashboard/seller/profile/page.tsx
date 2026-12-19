import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SellerProfileView } from "@/components/seller/seller-profile-view";

export const metadata: Metadata = {
  title: "Seller profile",
  description: "Manage your public creator profile and preview approved storefront listings.",
};

export default function SellerProfilePage() {
  return (
    <AuthGuard allow={["seller"]}>
      <SellerProfileView />
    </AuthGuard>
  );
}
