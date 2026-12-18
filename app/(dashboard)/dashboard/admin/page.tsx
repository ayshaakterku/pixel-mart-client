import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { RoleWelcome } from "@/components/dashboard/role-welcome";

export const metadata: Metadata = {
  title: "Admin dashboard",
};

export default function AdminDashboardPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <RoleWelcome />
    </AuthGuard>
  );
}
