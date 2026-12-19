import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

type StarRatingProps = {
  rating: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
};

const sizeClasses = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
} as const;

/** Gold star rating with filled, half and empty states plus an accessible label. */
export function StarRating({
  rating,
  count,
  size = "sm",
  showValue = false,
  className,
}: StarRatingProps) {
  const safeRating = Number.isFinite(rating) ? Math.min(5, Math.max(0, rating)) : 0;
  const rounded = Math.round(safeRating * 2) / 2;
  const label =
    count !== undefined
      ? `Rated ${safeRating.toFixed(1)} out of 5 from ${count} review${count === 1 ? "" : "s"}`
      : `Rated ${safeRating.toFixed(1)} out of 5`;

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span role="img" aria-label={label} className="inline-flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, index) => {
          const position = index + 1;
          const iconClass = cn(sizeClasses[size], "shrink-0");
          if (rounded >= position) {
            return (
              <Star
                key={position}
                aria-hidden="true"
                className={cn(iconClass, "fill-gold text-gold")}
              />
            );
          }
          if (rounded >= position - 0.5) {
            return (
              <StarHalf
                key={position}
                aria-hidden="true"
                className={cn(iconClass, "fill-gold text-gold")}
              />
            );
          }
          return (
            <Star
              key={position}
              aria-hidden="true"
              className={cn(iconClass, "text-muted-foreground/40")}
            />
          );
        })}
      </span>
      {showValue ? (
        <span className="text-sm font-medium text-foreground">{safeRating.toFixed(1)}</span>
      ) : null}
      {count !== undefined ? (
        <span className="text-xs text-muted-foreground">
          {count > 0 ? `(${count})` : "(new)"}
        </span>
      ) : null}
    </span>
  );
}
