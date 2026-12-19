"use client";

import { useSyncExternalStore } from "react";
import { MAX_COMPARE_ITEMS, normalizeCompareId } from "./compare-query";

export type CompareItem = {
  id: string;
  name: string;
  slug: string;
  thumbnail: string;
  addedAt: string;
};

export type CompareAddResult = {
  items: CompareItem[];
  added: boolean;
  full: boolean;
};

export type CompareToggleResult = {
  items: CompareItem[];
  added: boolean;
  removed: boolean;
  full: boolean;
};

export const COMPARE_STORAGE_KEY = "pixelmart:compare";
export const COMPARE_UPDATED_EVENT = "pixelmart:compare-updated";

const EMPTY_COMPARE: CompareItem[] = [];

// Cache the parsed list so useSyncExternalStore gets a stable snapshot
// between writes (same localStorage string returns the same array).
let cachedRaw: string | null | undefined;
let cachedItems: CompareItem[] = EMPTY_COMPARE;

function parseCompareEntry(value: unknown): CompareItem | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    typeof record.name !== "string" ||
    typeof record.slug !== "string" ||
    typeof record.thumbnail !== "string"
  ) {
    return null;
  }

  const id = normalizeCompareId(record.id);
  if (!id) return null;

  return {
    id,
    name: record.name,
    slug: record.slug,
    thumbnail: record.thumbnail,
    addedAt:
      typeof record.addedAt === "string" && record.addedAt
        ? record.addedAt
        : new Date(0).toISOString(),
  };
}

function parseCompare(raw: string | null): CompareItem[] {
  if (!raw) return EMPTY_COMPARE;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_COMPARE;

    const items: CompareItem[] = [];
    const seen = new Set<string>();
    for (const value of parsed) {
      const item = parseCompareEntry(value);
      if (!item || seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
      if (items.length >= MAX_COMPARE_ITEMS) break;
    }

    return items.length > 0 ? items : EMPTY_COMPARE;
  } catch {
    return EMPTY_COMPARE;
  }
}

export function readCompare(): CompareItem[] {
  if (typeof window === "undefined") return EMPTY_COMPARE;
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    cachedItems = parseCompare(raw);
    return cachedItems;
  } catch {
    return EMPTY_COMPARE;
  }
}

function writeCompare(items: CompareItem[]): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(items);
  try {
    window.localStorage.setItem(COMPARE_STORAGE_KEY, raw);
  } catch {
    // Storage can be unavailable (private mode or quota); keep in-memory state.
  }
  cachedRaw = raw;
  cachedItems = items;
  window.dispatchEvent(new CustomEvent(COMPARE_UPDATED_EVENT, { detail: items }));
}

/** Add a product to the local comparison list (max three, no duplicates). */
export function addToCompare(
  item: Pick<CompareItem, "id" | "name" | "slug" | "thumbnail">,
): CompareAddResult {
  const id = normalizeCompareId(item.id);
  const current = readCompare();
  if (!id) return { items: current, added: false, full: false };
  if (current.some((entry) => entry.id === id)) {
    return { items: current, added: false, full: false };
  }
  if (current.length >= MAX_COMPARE_ITEMS) {
    return { items: current, added: false, full: true };
  }

  const next = [...current, { ...item, id, addedAt: new Date().toISOString() }];
  writeCompare(next);
  return { items: next, added: true, full: false };
}

export function removeFromCompare(productId: string): CompareItem[] {
  const id = normalizeCompareId(productId);
  const current = readCompare();
  if (!id || !current.some((entry) => entry.id === id)) return current;
  const next = current.filter((entry) => entry.id !== id);
  writeCompare(next);
  return next;
}

export function clearCompare(): void {
  if (typeof window === "undefined") return;
  writeCompare([]);
}

/** Add the product when absent, remove it when already selected. */
export function toggleCompare(
  item: Pick<CompareItem, "id" | "name" | "slug" | "thumbnail">,
): CompareToggleResult {
  const id = normalizeCompareId(item.id);
  const current = readCompare();
  if (id && current.some((entry) => entry.id === id)) {
    const items = removeFromCompare(id);
    return { items, added: false, removed: true, full: false };
  }

  const result = addToCompare({ ...item, id: item.id });
  return {
    items: result.items,
    added: result.added,
    removed: false,
    full: result.full,
  };
}

/** Subscribe to comparison updates from this tab (custom event) and other tabs (storage). */
export function subscribeCompare(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === COMPARE_STORAGE_KEY) onChange();
  };
  window.addEventListener(COMPARE_UPDATED_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(COMPARE_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Reactive comparison items; SSR and the initial hydration render are empty. */
export function useCompareItems(): CompareItem[] {
  return useSyncExternalStore(subscribeCompare, readCompare, () => EMPTY_COMPARE);
}

/** Reactive comparison count; SSR and initial hydration render 0. */
export function useCompareCount(): number {
  return useSyncExternalStore(
    subscribeCompare,
    () => readCompare().length,
    () => 0,
  );
}
