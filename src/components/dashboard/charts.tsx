"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { compactBdt, monthLabel } from "@/lib/format";
import { EmptyState } from "@/components/shared/states";
import { BarChart3 } from "lucide-react";
import type { MonthPoint } from "@/types";

/** Fills missing months with zero so the trend reads honestly. */
export function fillMonths(points: MonthPoint[], months: number, key: "revenue" | "bookings") {
  const now = new Date();
  const out: { label: string; value: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const hit = points.find((p) => p.year === d.getFullYear() && p.month === d.getMonth() + 1);
    out.push({ label: monthLabel(d.getFullYear(), d.getMonth() + 1), value: (hit?.[key] as number | undefined) ?? 0 });
  }
  return out;
}

const SERIES = "#b5431d";

/** Single-series trend (one color, no legend: the panel title names it). */
export function TrendChart({ data, kind = "area", valueLabel, currency = true, height = 260 }: { data: { label: string; value: number }[]; kind?: "area" | "bar"; valueLabel: string; currency?: boolean; height?: number }) {
  const config: ChartConfig = { value: { label: valueLabel, color: SERIES } };
  if (!data.some((d) => d.value > 0)) {
    return <EmptyState icon={BarChart3} title="No data yet" description="This chart fills in as bookings and payments come through." className="py-10" />;
  }
  const fmt = (v: number) => (currency ? compactBdt(v) : String(v));

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      {kind === "area" ? (
        <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="#e8dfd1" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} width={52} fontSize={12} tickFormatter={fmt} allowDecimals={false} />
          <ChartTooltip cursor={{ stroke: "#6b5d52", strokeDasharray: "3 3" }} content={<ChartTooltipContent formatter={(v) => <span className="font-semibold">{currency ? `৳${Number(v).toLocaleString("en-US")}` : v}</span>} />} />
          <Area dataKey="value" type="monotone" stroke="var(--color-value)" strokeWidth={2} fill="var(--color-value)" fillOpacity={0.12} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fffdf9" }} />
        </AreaChart>
      ) : (
        <BarChart data={data} margin={{ left: 4, right: 8, top: 8 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="#e8dfd1" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} width={40} fontSize={12} tickFormatter={fmt} allowDecimals={false} />
          <ChartTooltip cursor={{ fill: "#f3ece1" }} content={<ChartTooltipContent formatter={(v) => <span className="font-semibold">{currency ? `৳${Number(v).toLocaleString("en-US")}` : v}</span>} />} />
          <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={36} />
        </BarChart>
      )}
    </ChartContainer>
  );
}

/** Ranked horizontal bars in one hue. Each row is labelled, so identity is never color-alone. */
export function RankedBars({ rows, format = (v) => String(v), emptyText = "Nothing to show yet." }: { rows: { label: string; value: number; sub?: string }[]; format?: (v: number) => string; emptyText?: string }) {
  if (!rows.length) return <p className="py-8 text-center text-sm text-cocoa">{emptyText}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3.5">
      {rows.map((row) => (
        <li key={row.label} className="group" title={`${row.label}: ${format(row.value)}`}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-ink">
              {row.label}
              {row.sub && <span className="ml-1.5 text-xs font-normal text-cocoa">{row.sub}</span>}
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-ink">{format(row.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-ember transition-all duration-500 group-hover:bg-ember-deep" style={{ width: `${Math.max(3, (row.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
