import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type StatTone = "brand" | "moss" | "gold" | "ink" | "rose";

const toneClasses: Record<StatTone, string> = {
  brand: "bg-brand/12 text-brand",
  moss: "bg-moss/12 text-moss",
  gold: "bg-gold/25 text-gold-foreground",
  ink: "bg-primary/10 text-primary",
  rose: "bg-destructive/10 text-destructive",
};

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: StatTone;
};

/** Dashboard KPI card: label, serif figure, supporting hint and tinted icon. */
export function StatCard({ icon: Icon, label, value, hint, tone = "brand" }: StatCardProps) {
  return (
    <div className="surface-card flex items-start gap-4 p-5">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          toneClasses[tone],
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 break-words font-display text-2xl font-semibold leading-tight tracking-tight tabular-nums">
          {value}
        </p>
        {hint ? (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="surface-card flex items-start gap-4 p-5">
      <Skeleton className="size-10 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-7 w-16" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}

export function StatGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {children}
    </div>
  );
}
