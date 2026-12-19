"use client";

import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type RouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  description?: string;
};

/** Shared error boundary UI for storefront routes, with a retry action. */
export function RouteError({
  error,
  reset,
  title = "We couldn't load this page.",
  description = "The storefront had trouble fetching fresh data. Try again, or head back to explore approved products.",
}: RouteErrorProps) {
  return (
    <section className="container-page flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle aria-hidden="true" className="size-6" />
      </span>
      <p className="eyebrow mt-6 text-destructive">Something went wrong</p>
      <h1 className="display-title mt-3 max-w-2xl">{title}</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      {error.digest ? (
        <p className="mt-2 font-mono text-xs text-muted-foreground/80">Reference: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => reset()}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            <Home aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </Button>
      </div>
    </section>
  );
}
