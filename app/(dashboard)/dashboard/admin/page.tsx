import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/admin/admin-dashboard-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Platform users, products, approvals, orders and verified revenue at a glance.",
};

export default function AdminDashboardPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminDashboardView />
    </AuthGuard>
  );
}
