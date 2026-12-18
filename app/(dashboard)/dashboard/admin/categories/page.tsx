import type { Metadata } from "next";
import { AdminCategoriesView } from "@/components/admin/admin-categories-view";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Categories",
};

export default function AdminCategoriesPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminCategoriesView />
    </AuthGuard>
  );
}
