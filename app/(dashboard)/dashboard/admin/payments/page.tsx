import type { Metadata } from "next";
import { AdminPaymentsView } from "@/components/admin/admin-payments-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Admin payments",
  description: "Audit payment records, gateway status and safe verification details.",
};

export default function AdminPaymentsPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminPaymentsView />
    </AuthGuard>
  );
}
