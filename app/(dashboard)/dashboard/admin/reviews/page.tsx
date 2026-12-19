import type { Metadata } from "next";
import { AdminReviewsView } from "@/components/admin/admin-reviews-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Admin reviews",
  description: "Moderate buyer reviews with required reasons and soft deletion.",
};

export default function AdminReviewsPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminReviewsView />
    </AuthGuard>
  );
}
