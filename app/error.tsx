"use client";

import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" />
      </span>
      <p className="eyebrow mt-6 text-destructive">Something went wrong</p>
      <h1 className="display-title mt-3">We hit an unexpected snag.</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page could not be loaded. This is usually temporary — try again, and if it keeps
        happening come back in a few minutes.
      </p>
      {error.digest ? (
        <p className="mt-2 font-mono text-xs text-muted-foreground/80">Reference: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => reset()}>
          <RotateCcw className="size-4" />
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            <Home className="size-4" />
            Back to home
          </Link>
        </Button>
      </div>
    </div>
  );
}
