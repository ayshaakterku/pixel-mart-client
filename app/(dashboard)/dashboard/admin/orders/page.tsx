import type { Metadata } from "next";
import { AdminOrdersView } from "@/components/admin/admin-orders-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Admin orders",
  description: "Search and inspect every order and its verified payment status.",
};

export default function AdminOrdersPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminOrdersView />
    </AuthGuard>
  );
}
