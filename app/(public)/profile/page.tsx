import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { ProfileForm } from "@/components/profile/profile-form";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your PixelMart profile details.",
};

export default function ProfilePage() {
  return (
    <section className="container-page py-10 md:py-14">
      <div className="mb-8 space-y-2">
        <p className="eyebrow">Account</p>
        <h1 className="page-title">Profile</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Manage your name, photo and contact details. Everything here is visible on your public
          creator profile once you become a seller.
        </p>
      </div>
      <AuthGuard>
        <ProfileForm />
      </AuthGuard>
    </section>
  );
}
