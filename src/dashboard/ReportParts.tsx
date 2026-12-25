"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "../primitives/Button";
import { DateField } from "../datetime/fields";
import { ShareBars } from "./Stats";
import { heatGrid, hourText, PERIODS, type Period } from "./report";

/** 7, 30 or 90 days, or a range of the person's own. Choosing one clears the other and keeps the open tab. */
export function PeriodBar({ period, today }: { period: Period; today: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const current = useSearchParams();
  const [from, setFrom] = React.useState(period.from);
  const [to, setTo] = React.useState(period.to);
  const go = (params: Record<string, string>) => {
    const tab = current?.get("tab");
    const next = new URLSearchParams({ ...(tab ? { tab } : {}), ...params });
    router.push(next.size ? `${pathname}?${next}` : pathname);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-lg border border-bf-line bg-bf-surface p-0.5" role="group" aria-label="Period">
        {PERIODS.map((d) => {
          const on = !period.custom && period.days === d;
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              onClick={() => go(d === 30 ? {} : { days: String(d) })}
              className={`rounded-md px-3 py-1 pointer-coarse:min-h-10 text-[13px] font-medium ${on ? "bg-bf-brand text-bf-on-brand" : "text-bf-copy hover:bg-bf-surface-alt"}`}
            >
              {d} days
            </button>
          );
        })}
      </div>
      <form
        className="flex w-full flex-wrap items-center gap-2 sm:w-auto"
        onSubmit={(e) => {
          e.preventDefault();
          if (from && to) go({ from, to });
        }}
      >
        <div className="min-w-0 flex-1 sm:flex-none">
          <DateField aria-label="From date" className="h-8 text-[13px]" value={from} max={to} today={today} required onChange={setFrom} />
        </div>
        <span className="text-xs text-bf-muted">to</span>
        <div className="min-w-0 flex-1 sm:flex-none">
          <DateField aria-label="To date" className="h-8 text-[13px]" value={to} min={from} max={today} today={today} required onChange={setTo} />
        </div>
        <Button type="submit" size="sm" className="w-full sm:w-auto" variant={period.custom ? "primary" : "secondary"}>
          Apply
        </Button>
      </form>
    </div>
  );
}

/**
 * Share bars with whole numbers written the Indian way. ShareBars takes a function to write its values, and a server
 * component cannot hand a function to the browser, so the format is chosen here, on the browser side.
 */
export function CountBars({ rows }: { rows: { key: string; label: string; value: number; note?: string }[] }) {
  return <ShareBars rows={rows} format={(v) => v.toLocaleString("en-IN")} />;
}

/** When people look: one square for each hour of each weekday, darker with more views. Each square says its figure on hover. */
export function HeatMap({ hours }: { hours: { dow: number; hour: number; n: number }[] }) {
  const { rows, max, busiest } = heatGrid(hours);
  if (!busiest) return <p className="text-sm text-bf-muted">Nothing in this period.</p>;
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-[2px] text-[11px] text-bf-muted">
          <caption className="sr-only">Page views by day of the week and hour</caption>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Day</span>
              </th>
              {rows[0]!.cells.map((_, h) => (
                <th key={h} scope="col" className="font-normal">
                  <span className={h % 3 ? "sr-only" : ""}>{hourText(h)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.day}>
                <th scope="row" className="pr-2 text-left font-normal">
                  {r.day.slice(0, 3)}
                </th>
                {r.cells.map((n, h) => (
                  <td key={h} title={`${r.day}, ${hourText(h)}: ${n} ${n === 1 ? "view" : "views"}`} className="relative h-6 overflow-hidden rounded-sm bg-bf-surface-alt">
                    {n > 0 ? <span aria-hidden className="absolute inset-0 bg-bf-brand" style={{ opacity: 0.15 + 0.85 * (n / max) }} /> : null}
                    <span className="sr-only">{n}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-bf-muted">
        Busiest: {busiest} ({max} {max === 1 ? "view" : "views"}).
      </p>
    </>
  );
}
