"use client";

import { BarChart3 } from "lucide-react";
import { useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AdminCategoryPoint,
  AdminMonthlyRegistrationPoint,
  AdminMonthlySalesPoint,
  SellerMonthlyPoint,
} from "@/lib/dashboard";
import { cn } from "@/lib/utils";

/** Paper & Ink chart palette (ember, moss, gold, ink blue, dusty rose). */
const CHART_COLORS = {
  ember: "oklch(0.56 0.19 34)",
  moss: "oklch(0.48 0.075 165)",
  gold: "oklch(0.78 0.14 80)",
  inkBlue: "oklch(0.45 0.08 250)",
  rose: "oklch(0.62 0.1 10)",
  grid: "oklch(0.885 0.018 80)",
  axis: "oklch(0.47 0.02 62)",
} as const;

const axisTick = { fill: CHART_COLORS.axis, fontSize: 11 };

function compactMoney(cents: number): string {
  const dollars = Math.round(cents / 100);
  if (Math.abs(dollars) >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`;
  if (Math.abs(dollars) >= 1_000) return `$${(dollars / 1_000).toFixed(1)}k`;
  return `$${dollars}`;
}

function fullMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    (Number.isFinite(cents) ? cents : 0) / 100,
  );
}

const tooltipStyle =
  "rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground shadow-lift";

function TooltipRow({
  color,
  name,
  children,
}: {
  color: string;
  name: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-5">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
        {name}
      </span>
      <span className="font-medium tabular-nums">{children}</span>
    </li>
  );
}

export function ChartCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("surface-card min-w-0 p-5 md:p-6", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background/50 px-4 text-center">
      <BarChart3 aria-hidden="true" className="size-5 text-muted-foreground" />
      <p className="max-w-xs text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

/** Seller monthly gross sales vs 90% net earnings (last 12 months). */
export function SellerSalesEarningsChart({ data }: { data: SellerMonthlyPoint[] }) {
  const reduceMotion = useReducedMotion();
  const hasActivity = data.some((point) => point.gross > 0 || point.earnings > 0);

  if (!hasActivity) {
    return (
      <ChartEmpty message="No paid sales in the last 12 months yet. Your monthly gross sales and net earnings will chart here." />
    );
  }

  return (
    <div
      role="img"
      aria-label="Bar chart of monthly gross sales and net earnings over the last 12 months"
      className="h-72 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={(value) => compactMoney(Number(value))} width={56} />
          <Tooltip
            cursor={{ fill: "oklch(0.93 0.018 82)", fillOpacity: 0.6 }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              return (
                <div className={tooltipStyle}>
                  <p className="mb-1 font-semibold">{String(label ?? "")}</p>
                  <ul className="space-y-0.5">
                    {payload.map((entry) => (
                      <TooltipRow
                        key={String(entry.dataKey ?? entry.name)}
                        color={typeof entry.color === "string" ? entry.color : CHART_COLORS.ember}
                        name={String(entry.name ?? "")}
                      >
                        {fullMoney(Number(entry.value))}
                      </TooltipRow>
                    ))}
                  </ul>
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="gross"
            name="Gross sales"
            fill={CHART_COLORS.ember}
            radius={[6, 6, 0, 0]}
            maxBarSize={22}
            isAnimationActive={!reduceMotion}
          />
          <Bar
            dataKey="earnings"
            name="Net earnings"
            fill={CHART_COLORS.moss}
            radius={[6, 6, 0, 0]}
            maxBarSize={22}
            isAnimationActive={!reduceMotion}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Admin monthly verified revenue (bars) vs paid orders (line). */
export function AdminRevenueChart({ data }: { data: AdminMonthlySalesPoint[] }) {
  const reduceMotion = useReducedMotion();
  const hasActivity = data.some((point) => point.revenue > 0 || point.orders > 0);

  if (!hasActivity) {
    return (
      <ChartEmpty message="No verified paid orders in the last 12 months yet. Monthly revenue and paid order counts will chart here." />
    );
  }

  return (
    <div
      role="img"
      aria-label="Chart of monthly verified revenue and paid orders over the last 12 months"
      className="h-80 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
          <YAxis
            yAxisId="revenue"
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => compactMoney(Number(value))}
            width={56}
          />
          <YAxis
            yAxisId="orders"
            orientation="right"
            allowDecimals={false}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={32}
          />
          <Tooltip
            cursor={{ fill: "oklch(0.93 0.018 82)", fillOpacity: 0.6 }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              return (
                <div className={tooltipStyle}>
                  <p className="mb-1 font-semibold">{String(label ?? "")}</p>
                  <ul className="space-y-0.5">
                    {payload.map((entry) => {
                      const key = String(entry.dataKey ?? entry.name);
                      return (
                        <TooltipRow
                          key={key}
                          color={typeof entry.color === "string" ? entry.color : CHART_COLORS.ember}
                          name={String(entry.name ?? "")}
                        >
                          {key === "revenue"
                            ? fullMoney(Number(entry.value))
                            : `${Number(entry.value)} ${Number(entry.value) === 1 ? "order" : "orders"}`}
                        </TooltipRow>
                      );
                    })}
                  </ul>
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            yAxisId="revenue"
            dataKey="revenue"
            name="Verified revenue"
            fill={CHART_COLORS.ember}
            radius={[6, 6, 0, 0]}
            maxBarSize={26}
            isAnimationActive={!reduceMotion}
          />
          <Line
            yAxisId="orders"
            type="monotone"
            dataKey="orders"
            name="Paid orders"
            stroke={CHART_COLORS.inkBlue}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLORS.inkBlue, strokeWidth: 0 }}
            activeDot={{ r: 5 }}
            isAnimationActive={!reduceMotion}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Admin monthly new user registrations. */
export function AdminRegistrationsChart({ data }: { data: AdminMonthlyRegistrationPoint[] }) {
  const reduceMotion = useReducedMotion();
  const hasActivity = data.some((point) => point.count > 0);

  if (!hasActivity) {
    return (
      <ChartEmpty message="No new accounts in the last 12 months yet. Monthly registrations will chart here." />
    );
  }

  return (
    <div
      role="img"
      aria-label="Bar chart of new user registrations per month over the last 12 months"
      className="h-64 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
          <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={32} />
          <Tooltip
            cursor={{ fill: "oklch(0.93 0.018 82)", fillOpacity: 0.6 }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              return (
                <div className={tooltipStyle}>
                  <p className="mb-1 font-semibold">{String(label ?? "")}</p>
                  <ul className="space-y-0.5">
                    {payload.map((entry) => (
                      <TooltipRow
                        key={String(entry.dataKey ?? entry.name)}
                        color={CHART_COLORS.moss}
                        name={String(entry.name ?? "New users")}
                      >
                        {`${Number(entry.value)} ${Number(entry.value) === 1 ? "user" : "users"}`}
                      </TooltipRow>
                    ))}
                  </ul>
                </div>
              );
            }}
          />
          <Bar
            dataKey="count"
            name="New users"
            fill={CHART_COLORS.moss}
            radius={[6, 6, 0, 0]}
            maxBarSize={24}
            isAnimationActive={!reduceMotion}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Admin product count per category (horizontal bars). */
export function AdminCategoryChart({ data }: { data: AdminCategoryPoint[] }) {
  const reduceMotion = useReducedMotion();
  const hasActivity = data.length > 0 && data.some((point) => point.count > 0);

  if (!hasActivity) {
    return (
      <ChartEmpty message="No products have been submitted yet. Category distribution will chart here." />
    );
  }

  const height = Math.max(240, data.length * 40 + 24);

  return (
    <div
      role="img"
      aria-label="Horizontal bar chart of product counts by category"
      style={{ height }}
      className="w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
        >
          <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={110}
          />
          <Tooltip
            cursor={{ fill: "oklch(0.93 0.018 82)", fillOpacity: 0.6 }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              return (
                <div className={tooltipStyle}>
                  <p className="mb-1 font-semibold">{String(label ?? "")}</p>
                  <ul className="space-y-0.5">
                    {payload.map((entry) => (
                      <TooltipRow
                        key={String(entry.dataKey ?? entry.name)}
                        color={CHART_COLORS.gold}
                        name="Products"
                      >
                        {`${Number(entry.value)} ${Number(entry.value) === 1 ? "product" : "products"}`}
                      </TooltipRow>
                    ))}
                  </ul>
                </div>
              );
            }}
          />
          <Bar
            dataKey="count"
            name="Products"
            fill={CHART_COLORS.gold}
            radius={[0, 6, 6, 0]}
            maxBarSize={20}
            isAnimationActive={!reduceMotion}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
