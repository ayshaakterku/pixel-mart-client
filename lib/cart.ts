export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  discountPrice: number | null;
  thumbnail: string;
  sellerName: string | null;
  addedAt: string;
};

export const CART_STORAGE_KEY = "pixelmart:cart";
export const CART_UPDATED_EVENT = "pixelmart:cart-updated";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartItem => {
      if (!item || typeof item !== "object") return false;
      const record = item as Record<string, unknown>;
      return typeof record.productId === "string" && typeof record.slug === "string";
    });
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT, { detail: items }));
}

export function addToCart(item: Omit<CartItem, "addedAt">): CartItem[] {
  const current = readCart();
  if (!current.some((entry) => entry.productId === item.productId)) {
    current.push({ ...item, addedAt: new Date().toISOString() });
    writeCart(current);
  }
  return current;
}

export function removeFromCart(productId: string): CartItem[] {
  const next = readCart().filter((item) => item.productId !== productId);
  writeCart(next);
  return next;
}

export function clearCart(): void {
  writeCart([]);
}

export function getCartCount(): number {
  return readCart().length;
}
