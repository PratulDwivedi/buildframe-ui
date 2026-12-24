"use client";

import * as React from "react";
import { TrendChart, type TrendSeries } from "./TrendChart";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayLabel = (v: string) => `${Number(v.slice(8, 10))} ${MONTHS[Number(v.slice(5, 7)) - 1] ?? ""}`;

/**
 * A chart of figures per day (rows keyed `day`, written yyyy-mm-dd), the days read as "23 Nov" and the figures the Indian way.
 * A client component, so the formatting functions stay on this side of the server boundary.
 */
export function DayTrend({ data, series, label, kind }: { data: Record<string, string | number>[]; series: TrendSeries[]; label: string; kind?: "line" | "stacked" }) {
  return <TrendChart data={data} xKey="day" series={series} label={label} kind={kind} formatX={dayLabel} format={(v) => v.toLocaleString("en-IN")} />;
}
