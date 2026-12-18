"use client";

import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { roleDashboardPath } from "@/lib/site";

export default function UnauthorizedPage() {
  const { user, isLoading } = useAuth();

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="paper-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
      />
      <div className="container-page relative flex min-h-[62vh] flex-col items-center justify-center py-16 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-7" />
        </span>
        <p className="eyebrow mt-6 text-destructive">403 · Unauthorized</p>
        <h1 className="display-title mt-3">You don&apos;t have access to this area.</h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
          This page is only available to a different role or account. If you think this is a
          mistake, check that you are signed in with the right account.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {!isLoading && user ? (
            <Button asChild>
              <Link href={roleDashboardPath[user.role]}>
                <LayoutDashboard className="size-4" />
                Go to my dashboard
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          )}
          <Button variant="outline" asChild>
            <Link href="/">
              <ArrowLeft className="size-4" />
              Back to home
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
