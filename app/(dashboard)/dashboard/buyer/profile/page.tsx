import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile/profile-form";

export const metadata: Metadata = {
  title: "Buyer profile",
  description: "Manage your PixelMart name, photo, phone and bio.",
};

export default function BuyerProfilePage() {
  return (
    <AuthGuard allow={["buyer"]}>
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Buyer"
          title="Profile"
          description="Manage your name, photo, phone and bio. Your email, role and account status are read-only and can only be changed by the platform."
        />
        <ProfileForm />
      </div>
    </AuthGuard>
  );
}
