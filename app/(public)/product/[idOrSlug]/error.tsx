"use client";

import { RouteError } from "@/components/store/route-error";

export default function ProductError({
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
      title="We couldn't load this product."
      description="The listing may be temporarily unavailable. Try again, or return to Explore to browse other approved products."
    />
  );
}
