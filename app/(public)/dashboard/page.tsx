"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { useAuth } from "@/components/providers/auth-provider";
import { roleDashboardPath } from "@/lib/site";

function RoleRedirect() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      router.replace(roleDashboardPath[user.role]);
    }
  }, [user, router]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
      <Loader2 className="size-5 animate-spin" />
      Taking you to your dashboard…
    </div>
  );
}

export default function DashboardRedirectPage() {
  return (
    <AuthGuard>
      <RoleRedirect />
    </AuthGuard>
  );
}
