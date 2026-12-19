import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { PaymentSkeleton, PaymentSuccessView } from "@/components/store/payment-views";

export const metadata: Metadata = {
  title: "Payment successful",
  description: "Confirm your PixelMart payment and access your secure downloads.",
};

export default function PaymentSuccessPage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentSuccessView />
      </Suspense>
    </AuthGuard>
  );
}
