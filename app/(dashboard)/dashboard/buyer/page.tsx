import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { RoleWelcome } from "@/components/dashboard/role-welcome";

export const metadata: Metadata = {
  title: "Buyer dashboard",
};

export default function BuyerDashboardPage() {
  return (
    <section className="container-page py-10 md:py-14">
      <AuthGuard allow={["buyer"]}>
        <RoleWelcome />
      </AuthGuard>
    </section>
  );
}
