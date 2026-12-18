import type { Metadata } from "next";
import { AdminSellersView } from "@/components/admin/admin-sellers-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Seller applications",
};

export default function AdminSellersPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminSellersView />
    </AuthGuard>
  );
}
