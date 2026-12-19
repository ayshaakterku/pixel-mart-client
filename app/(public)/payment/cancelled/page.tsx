import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { PaymentCancelledView, PaymentSkeleton } from "@/components/store/payment-views";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Your PixelMart checkout was cancelled. No payment was taken.",
};

export default function PaymentCancelledPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentCancelledView />
      </Suspense>
    </AuthGuard>
  );
}
