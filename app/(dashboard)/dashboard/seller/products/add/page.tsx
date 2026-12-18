import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ProductForm } from "@/components/seller/product-form";

export const metadata: Metadata = {
  title: "Add product",
};

export default function AddProductPage() {
  return (
    <AuthGuard allow={["seller"]}>
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Seller"
          title="Add a product"
          description="Describe your digital product, upload preview images and attach the private file buyers will download. Every product is reviewed by an admin before it goes live."
        />
        <ProductForm mode="create" />
      </div>
    </AuthGuard>
  );
}
