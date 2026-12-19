"use client";

import { Heart, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { addToWishlist, removeFromWishlist } from "@/lib/wishlist-api";

type WishlistButtonProps = {
  productId: string;
  productName?: string;
  /** Show the text label; compact icon-only buttons are used on product cards. */
  showLabel?: boolean;
  /** Where guests should return after signing in. Defaults to the current URL. */
  nextPath?: string;
  className?: string;
};

/**
 * Save or remove an approved product for buyer accounts.
 * - Guests are sent to Login and returned to the current page afterwards.
 * - Only buyers can keep a wishlist; sellers and admins see a clear message.
 */
export function WishlistButton({
  productId,
  productName,
  showLabel = false,
  nextPath,
  className,
}: WishlistButtonProps) {
  const { user, isLoading, setWishlist } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const saved = Boolean(
    user?.role === "buyer" && (user.wishlist ?? []).includes(productId),
  );
  const actionText = saved ? "Remove from wishlist" : "Save to wishlist";
  const accessibleName = productName ? `${actionText}: ${productName}` : actionText;

  async function handleClick() {
    if (isLoading || pending) return;

    if (!user) {
      toast.info("Sign in as a buyer to save products to your wishlist.");
      const returnTo =
        nextPath ?? `${window.location.pathname}${window.location.search}`;
      router.push(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (user.role !== "buyer") {
      toast.error("Only buyer accounts can save products to a wishlist.");
      return;
    }

    setPending(true);
    try {
      if (saved) {
        const result = await removeFromWishlist(productId);
        setWishlist(result.wishlist);
        toast.success(
          productName
            ? `${productName} removed from your wishlist.`
            : "Removed from your wishlist.",
        );
      } else {
        const result = await addToWishlist(productId);
        setWishlist(result.wishlist);
        toast.success(
          result.added
            ? productName
              ? `${productName} saved to your wishlist.`
              : "Saved to your wishlist."
            : "This product is already in your wishlist.",
        );
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Could not update your wishlist. Please try again."),
      );
    } finally {
      setPending(false);
    }
  }

  const activeStyle =
    "border-brand/40 bg-brand/8 text-brand hover:bg-brand/12 hover:text-brand";

  if (showLabel) {
    return (
      <Button
        type="button"
        variant="outline"
        disabled={isLoading || pending}
        aria-pressed={saved}
        aria-label={accessibleName}
        onClick={() => void handleClick()}
        className={cn(saved && activeStyle, className)}
      >
        {pending ? (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Heart
            aria-hidden="true"
            className={cn("size-4", saved && "fill-current")}
          />
        )}
        {saved ? "Saved" : "Wishlist"}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      disabled={isLoading || pending}
      aria-pressed={saved}
      aria-label={accessibleName}
      title={actionText}
      onClick={() => void handleClick()}
      className={cn("shrink-0", saved && activeStyle, className)}
    >
      {pending ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <Heart
          aria-hidden="true"
          className={cn("size-4", saved && "fill-current")}
        />
      )}
    </Button>
  );
}
