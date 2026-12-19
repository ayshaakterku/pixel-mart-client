import { apiFetch } from "./api";
import type { PublicProduct } from "./catalog";

export type WishlistData = {
  items: PublicProduct[];
  /** Current saved product ids after the server prunes unavailable items. */
  wishlist: string[];
};

export type WishlistMutationData = {
  productId: string;
  added?: boolean;
  removed?: boolean;
  wishlist: string[];
};

/** Fetch the signed-in buyer's saved approved products. */
export async function getMyWishlist(): Promise<WishlistData> {
  const response = await apiFetch<WishlistData>("/api/wishlist");
  return response.data;
}

/** Save an approved product to the buyer's wishlist (idempotent). */
export async function addToWishlist(productId: string): Promise<WishlistMutationData> {
  const response = await apiFetch<WishlistMutationData>("/api/wishlist", {
    method: "POST",
    body: { productId },
  });
  return response.data;
}

/** Remove a product from the buyer's wishlist (idempotent). */
export async function removeFromWishlist(
  productId: string,
): Promise<WishlistMutationData> {
  const response = await apiFetch<WishlistMutationData>(
    `/api/wishlist/${encodeURIComponent(productId)}`,
    { method: "DELETE" },
  );
  return response.data;
}
