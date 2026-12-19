"use client";

import { Scale } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleCompare, useCompareItems } from "@/lib/compare";
import { MAX_COMPARE_ITEMS } from "@/lib/compare-query";
import { cn } from "@/lib/utils";

export type ComparableProduct = {
  id: string;
  name: string;
  slug: string;
  thumbnail: string;
};

type CompareToggleProps = {
  product: ComparableProduct;
  /** Show the text label; compact icon-only buttons are used on product cards. */
  showLabel?: boolean;
  className?: string;
};

/**
 * Toggle a product in the local comparison list (max three). The tray and
 * `/compare` page read the same store, so changes update everywhere.
 */
export function CompareToggle({
  product,
  showLabel = false,
  className,
}: CompareToggleProps) {
  const items = useCompareItems();
  const inCompare = items.some((item) => item.id === product.id);
  const full = !inCompare && items.length >= MAX_COMPARE_ITEMS;

  const actionText = inCompare
    ? "Remove from comparison"
    : full
      ? `Comparison list is full (${MAX_COMPARE_ITEMS} products)`
      : "Add to comparison";

  function handleClick() {
    const result = toggleCompare(product);
    if (result.removed) {
      toast.success(`${product.name} removed from comparison.`);
      return;
    }
    if (result.added) {
      toast.success(
        `Added ${product.name} to compare (${result.items.length}/${MAX_COMPARE_ITEMS}).`,
      );
      return;
    }
    if (result.full) {
      toast.error(
        `You can compare up to ${MAX_COMPARE_ITEMS} products. Remove one from the tray first.`,
      );
    }
  }

  const activeStyle =
    "border-brand/40 bg-brand/8 text-brand hover:bg-brand/12 hover:text-brand";

  if (showLabel) {
    return (
      <Button
        type="button"
        variant="outline"
        aria-pressed={inCompare}
        aria-label={`${actionText}: ${product.name}`}
        title={actionText}
        onClick={handleClick}
        className={cn(inCompare && activeStyle, className)}
      >
        <Scale aria-hidden="true" className="size-4" />
        {inCompare ? "In compare" : "Compare"}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-pressed={inCompare}
      aria-label={`${actionText}: ${product.name}`}
      title={actionText}
      onClick={handleClick}
      className={cn("shrink-0", inCompare && activeStyle, className)}
    >
      <Scale aria-hidden="true" className="size-4" />
    </Button>
  );
}
