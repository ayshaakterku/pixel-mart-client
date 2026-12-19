import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { CheckoutView } from "@/components/store/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your server-verified order and complete payment securely with Stripe.",
};

export default function CheckoutPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <CheckoutView />
    </AuthGuard>
  );
}
