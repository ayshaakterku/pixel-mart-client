import type { Metadata } from "next";
import { AdminProductsView } from "@/components/admin/admin-products-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Product moderation",
};

export default function AdminProductsPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminProductsView />
    </AuthGuard>
  );
}
