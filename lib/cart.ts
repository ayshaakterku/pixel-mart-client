"use client";

import { useSyncExternalStore } from "react";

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

const EMPTY_CART: CartItem[] = [];

// Cache the parsed cart so useSyncExternalStore receives a stable snapshot
// between writes (reading the same localStorage string returns the same array).
let cachedRaw: string | null | undefined;
let cachedItems: CartItem[] = EMPTY_CART;

function parseCart(raw: string | null): CartItem[] {
  if (!raw) return EMPTY_CART;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_CART;
    const items = parsed.filter((item): item is CartItem => {
      if (!item || typeof item !== "object") return false;
      const record = item as Record<string, unknown>;
      return typeof record.productId === "string" && typeof record.slug === "string";
    });
    return items.length > 0 ? items : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
}

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    cachedItems = parseCart(raw);
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function writeCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(items);
  window.localStorage.setItem(CART_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedItems = items;
  window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT, { detail: items }));
}

export function addToCart(item: Omit<CartItem, "addedAt">): CartItem[] {
  const current = readCart();
  if (!current.some((entry) => entry.productId === item.productId)) {
    const next = [...current, { ...item, addedAt: new Date().toISOString() }];
    writeCart(next);
    return next;
  }
  return current;
}

export function removeFromCart(productId: string): CartItem[] {
  const next = readCart().filter((item) => item.productId !== productId);
  writeCart(next);
  return next;
}

export function clearCart(): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify([]);
  window.localStorage.setItem(CART_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedItems = EMPTY_CART;
  window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT, { detail: [] }));
}

export function getCartCount(): number {
  return readCart().length;
}

/** Subscribe to cart updates from this tab (custom event) and other tabs (storage). */
export function subscribeCart(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CART_STORAGE_KEY) onChange();
  };
  window.addEventListener(CART_UPDATED_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CART_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Reactive cart items; SSR and initial hydration render an empty cart. */
export function useCartItems(): CartItem[] {
  return useSyncExternalStore(subscribeCart, readCart, () => EMPTY_CART);
}

/** Reactive cart count; SSR and initial hydration render 0. */
export function useCartCount(): number {
  return useSyncExternalStore(
    subscribeCart,
    getCartCount,
    () => 0,
  );
}
