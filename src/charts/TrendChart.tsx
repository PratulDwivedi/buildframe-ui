"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "../lib/cn";

/**
 * Figures over time: lines to compare, or stacked bars for parts of a total. One value axis, at most five series (fold the
 * rest into "Other"), colours in fixed order from the `--bf-series-*` tokens, a legend for two or more series, the exact
 * figures on hover, and the same data as a table for anyone who cannot read the picture. Needs `recharts` in the app.
 */
export type TrendSeries = { key: string; label: string };
export type TrendRow = Record<string, string | number>;

export const MAX_SERIES = 5;
const colour = (i: number) => `var(--bf-series-${i + 1})`;
const AXIS = { fontSize: 11, fill: "var(--bf-muted)" } as const;

export function TrendChart({
  data,
  xKey,
  series,
  kind = "line",
  label,
  height = 240,
  formatX = (v) => v,
  format = (v) => v.toLocaleString(),
  className,
}: {
  data: TrendRow[];
  /** The field of each row along the bottom, usually a day. */
  xKey: string;
  series: TrendSeries[];
  kind?: "line" | "stacked";
  /** The accessible name of the chart. */
  label: string;
  height?: number;
  formatX?: (v: string) => string;
  format?: (v: number) => string;
  className?: string;
}) {
  const [table, setTable] = React.useState(false);
  const shown = series.slice(0, MAX_SERIES);
  const value = (row: TrendRow, key: string) => Number(row[key] ?? 0);
  if (!data.some((r) => shown.some((s) => value(r, s.key) !== 0))) {
    return <p className={cn("grid place-items-center text-sm text-bf-muted", className)} style={{ height }}>Nothing in this period.</p>;
  }
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="var(--bf-line)" />
      <XAxis dataKey={xKey} tickFormatter={(v) => formatX(String(v))} tick={AXIS} tickLine={false} axisLine={{ stroke: "var(--bf-line)" }} minTickGap={24} />
      <YAxis allowDecimals={false} tickFormatter={(v) => format(Number(v))} tick={AXIS} tickLine={false} axisLine={false} width={40} />
      <Tooltip
        cursor={{ fill: "var(--bf-surface-alt)", stroke: "var(--bf-line-strong)" }}
        labelFormatter={(v) => formatX(String(v))}
        formatter={(v) => format(Number(v))}
        contentStyle={{ background: "var(--bf-surface)", border: "1px solid var(--bf-line)", borderRadius: 8, fontSize: 12, color: "var(--bf-ink)" }}
        itemStyle={{ color: "var(--bf-ink)" }}
        labelStyle={{ color: "var(--bf-muted)" }}
      />
    </>
  );
  return (
    <div className={className}>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-bf-muted">
        {shown.length > 1 &&
          shown.map((s, i) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm" style={{ background: colour(i) }} /> {s.label}
            </span>
          ))}
        <button type="button" aria-pressed={table} onClick={() => setTable((t) => !t)} className="bf-tap ml-auto rounded text-bf-brand-strong hover:underline">
          {table ? "Show chart" : "Show table"}
        </button>
      </div>
      {table ? (
        <div className="overflow-auto" style={{ height }}>
          <table className="w-full text-xs tabular-nums">
            <caption className="sr-only">{label}</caption>
            <thead className="sticky top-0 bg-bf-surface text-bf-muted">
              <tr>
                <th scope="col" className="py-1 text-left font-medium">Date</th>
                {shown.map((s) => (
                  <th key={s.key} scope="col" className="py-1 pl-3 text-right font-medium">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="text-bf-ink">
              {data.map((r) => (
                <tr key={String(r[xKey])} className="border-t border-bf-line">
                  <th scope="row" className="py-1 text-left font-normal">{formatX(String(r[xKey]))}</th>
                  {shown.map((s) => (
                    <td key={s.key} className="py-1 pl-3 text-right">{format(value(r, s.key))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div role="img" aria-label={label} style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            {kind === "line" ? (
              <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                {axes}
                {shown.map((s, i) => (
                  <Line key={s.key} dataKey={s.key} name={s.label} stroke={colour(i)} strokeWidth={2} dot={false} activeDot={{ r: 4 }} type="linear" isAnimationActive={false} />
                ))}
              </LineChart>
            ) : (
              <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                {axes}
                {shown.map((s, i) => (
                  <Bar key={s.key} dataKey={s.key} name={s.label} stackId="all" fill={colour(i)} stroke="var(--bf-surface)" strokeWidth={1} maxBarSize={24} isAnimationActive={false} />
                ))}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
