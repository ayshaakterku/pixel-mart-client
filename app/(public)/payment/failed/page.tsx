import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { PaymentFailedView, PaymentSkeleton } from "@/components/store/payment-views";

export const metadata: Metadata = {
  title: "Payment failed",
  description: "Your PixelMart payment could not be completed. Your cart is still saved.",
};

export default function PaymentFailedPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentFailedView />
      </Suspense>
    </AuthGuard>
  );
}
