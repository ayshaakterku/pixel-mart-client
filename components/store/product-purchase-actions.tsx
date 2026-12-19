"use client";

import { Loader2, ShoppingBag, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/cart";

type ProductPurchaseActionsProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    discountPrice: number | null;
    thumbnail: string;
    sellerName: string | null;
  };
};

/**
 * Buy Now / Add to Cart actions.
 * - Guests are sent to Login with a return path back to this product.
 * - Only buyer accounts can purchase; sellers and admins see an explanation.
 * - Buyer selections are stored in the local cart, ready for checkout.
 */
export function ProductPurchaseActions({ product }: ProductPurchaseActionsProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const productPath = `/product/${product.slug}`;
  const loginHref = `/login?next=${encodeURIComponent(productPath)}`;

  function handlePurchase(buyNow: boolean) {
    if (isLoading) return;

    if (!user) {
      toast.info("Sign in to purchase this product.");
      router.push(loginHref);
      return;
    }

    if (user.role !== "buyer") {
      toast.error("Only buyer accounts can purchase products.");
      return;
    }

    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      thumbnail: product.thumbnail,
      sellerName: product.sellerName,
    });

    if (buyNow) {
      toast.success("Added to your cart. Opening checkout…");
      router.push("/checkout");
    } else {
      toast.success("Added to your cart.");
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          type="button"
          size="lg"
          disabled={isLoading}
          onClick={() => handlePurchase(true)}
          className="w-full"
        >
          {isLoading ? (
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Zap aria-hidden="true" className="size-4" />
          )}
          Buy Now
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isLoading}
          onClick={() => handlePurchase(false)}
          className="w-full"
        >
          <ShoppingBag aria-hidden="true" className="size-4" />
          Add to Cart
        </Button>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground" role="status">
        {isLoading
          ? "Checking your account..."
          : !user
            ? "Guests can browse freely. When you buy, you'll sign in and return right back to this product."
            : user.role === "buyer"
              ? "Secure checkout, instant download after payment. Only buyer accounts can purchase."
              : `You're signed in as ${user.role}. Only buyer accounts can purchase products.`}
      </p>
    </div>
  );
}
