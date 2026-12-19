"use client";

import { MessageSquare } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";

/** Explains who can review a product. The review form itself arrives with verified orders. */
export function ReviewCallout({ productPath }: { productPath: string }) {
  const { user, isLoading } = useAuth();

  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/70 p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <MessageSquare aria-hidden="true" className="size-4 text-brand" />
        Verified reviews only
      </p>

      {isLoading ? (
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded-full bg-muted" aria-hidden="true" />
      ) : !user ? (
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-muted-foreground">
            Only buyers with a paid order for this product can leave a review, one per buyer.
            Sign in to see whether this product is ready to review.
          </p>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href={`/login?next=${encodeURIComponent(productPath)}`}>Sign in to review</Link>
          </Button>
        </div>
      ) : user.role !== "buyer" ? (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Reviews are reserved for verified buyer accounts. Seller and admin accounts cannot
          post reviews, and sellers can never review their own products.
        </p>
      ) : (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Only buyers with a paid order for this product can review it, one review per buyer.
          Once your order is confirmed, the review form unlocks right here, and you can edit or
          delete your own review at any time.
        </p>
      )}
    </div>
  );
}
