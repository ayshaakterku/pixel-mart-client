import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { EditProductView } from "@/components/seller/edit-product-view";

export const metadata: Metadata = {
  title: "Edit product",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AuthGuard allow={["seller"]}>
      <EditProductView productId={id} />
    </AuthGuard>
  );
}
