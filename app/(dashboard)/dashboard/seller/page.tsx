import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { RoleWelcome } from "@/components/dashboard/role-welcome";

export const metadata: Metadata = {
  title: "Seller dashboard",
};

export default function SellerDashboardPage() {
  return (
    <AuthGuard allow={["seller"]}>
      <RoleWelcome />
    </AuthGuard>
  );
}
