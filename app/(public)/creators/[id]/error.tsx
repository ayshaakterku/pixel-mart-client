"use client";

import { RouteError } from "@/components/store/route-error";

export default function CreatorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      error={error}
      reset={reset}
      title="We couldn't load this creator storefront."
      description="The profile may be temporarily unavailable. Try again, or head back to Explore to keep browsing approved products."
    />
  );
}
