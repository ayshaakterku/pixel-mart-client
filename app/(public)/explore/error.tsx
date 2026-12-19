"use client";

import { RouteError } from "@/components/store/route-error";

export default function ExploreError({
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
      title="The catalogue didn't load."
      description="We couldn't fetch matching products from the storefront. Try again, or reset to all approved products."
    />
  );
}
