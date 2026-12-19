import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a free PixelMart account to shop digital products as a buyer, or apply to open your own storefront as a seller.",
};

function RegisterFormFallback() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-16 animate-pulse rounded-xl bg-muted" />
      <div className="h-16 animate-pulse rounded-xl bg-muted" />
      <div className="h-24 animate-pulse rounded-xl bg-muted" />
      <div className="h-16 animate-pulse rounded-xl bg-muted" />
      <div className="h-11 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join PixelMart"
      title="Create your account"
      description="Every new account starts securely as a buyer. Choose Buyer to shop digital products, or Seller to create your account and go straight to the seller application for admin approval."
    >
      <Suspense fallback={<RegisterFormFallback />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
