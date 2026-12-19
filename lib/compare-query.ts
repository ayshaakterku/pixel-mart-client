/** Shared limits and pure URL helpers for side-by-side product comparison. */

export const MAX_COMPARE_ITEMS = 3;

const COMPARE_ID_PATTERN = /^[a-f\d]{24}$/i;

/** Normalise a single product id to lowercase Mongo ObjectId form, or null. */
export function normalizeCompareId(value: string): string | null {
  const id = value.trim().toLowerCase();
  return COMPARE_ID_PATTERN.test(id) ? id : null;
}

/**
 * Parse comma-separated and/or repeated `ids` values into at most three
 * unique, valid product ids in the order they were requested.
 */
export function parseCompareIds(
  input: string | readonly string[] | null | undefined,
): string[] {
  if (!input) return [];

  const rawValues = typeof input === "string" ? [input] : input;
  const ids: string[] = [];

  for (const raw of rawValues) {
    for (const part of raw.split(",")) {
      const id = normalizeCompareId(part);
      if (!id || ids.includes(id)) continue;
      ids.push(id);
      if (ids.length >= MAX_COMPARE_ITEMS) return ids;
    }
  }

  return ids;
}

/** Build the canonical public comparison URL for the given product ids. */
export function compareHref(ids: readonly string[]): string {
  const clean = parseCompareIds(ids);
  return clean.length > 0 ? `/compare?ids=${clean.join(",")}` : "/compare";
}
