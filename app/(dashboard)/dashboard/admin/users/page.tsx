import type { Metadata } from "next";
import { AdminUsersView } from "@/components/admin/admin-users-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Admin users",
  description: "View accounts, change roles and block or unblock access.",
};

export default function AdminUsersPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminUsersView />
    </AuthGuard>
  );
}
