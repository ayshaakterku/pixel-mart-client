import { cn } from "@/lib/utils";

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("surface-card overflow-hidden", className)} aria-hidden="true">
      <div className="aspect-[16/10] w-full bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-20 rounded-full bg-muted" />
        <div className="h-4 w-4/5 rounded-full bg-muted" />
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-3 w-24 rounded-full bg-muted" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-16 rounded-full bg-muted" />
        </div>
        <div className="h-10 w-full rounded-xl bg-muted" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
