"use client";

import { RefreshCw } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/lib/types";

type AuthGuardProps = {
  /** Roles allowed to render the children. Defaults to any authenticated role. */
  allow?: UserRole[];
  children: ReactNode;
};

const ALL_ROLES: UserRole[] = ["buyer", "seller", "admin"];

/**
 * Client-side route guard. Always waits for the session + profile before any
 * redirect, so a logged-in user is never bounced to Login on page reload.
 */
export function AuthGuard({ allow = ALL_ROLES, children }: AuthGuardProps) {
  const { user, isLoading, hasSession, isSigningOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const allowKey = allow.join(",");

  useEffect(() => {
    if (isLoading || isSigningOut) return;

    if (!user) {
      // A session without a profile means the profile request failed
      // transiently; never send a signed-in user back to Login.
      if (!hasSession) {
        // Preserve query parameters (e.g. /payment/success?orderId=...) so the
        // user returns to the intended page after signing in.
        const search = typeof window !== "undefined" ? window.location.search : "";
        router.replace(`/login?next=${encodeURIComponent(`${pathname}${search}`)}`);
      }
      return;
    }

    if (!allowKey.split(",").includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [isLoading, isSigningOut, user, hasSession, allowKey, router, pathname]);

  // A user-initiated sign-out redirects to Home; never race it with a redirect
  // from the protected page they are leaving.
  if (isSigningOut) {
    return <AuthLoading label="Signing out…" />;
  }

  if (isLoading) {
    return <AuthLoading />;
  }

  if (!user) {
    if (hasSession) {
      return (
        <div
          role="alert"
          className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center"
        >
          <p className="max-w-sm text-sm text-muted-foreground">
            We couldn&apos;t load your profile right now. Your session is still active.
          </p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="size-4" />
            Try again
          </Button>
        </div>
      );
    }
    return <AuthLoading label="Redirecting to login…" />;
  }

  if (!allowKey.split(",").includes(user.role)) {
    return <AuthLoading label="Redirecting…" />;
  }

  return <>{children}</>;
}
