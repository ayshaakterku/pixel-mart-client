"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/**
 * False during SSR and the initial hydration render, true afterwards.
 * Use it to avoid hydration mismatches when reading browser-only state
 * (for example localStorage or window.location).
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
