"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { Card } from "../primitives/Status";
import { periodChange, type SeriesPoint } from "./series";

/**
 * Dashboard pieces (from buildframe_ecomm's dashboard): a stat tile with an icon and a change against the period
 * before, bars per day in plain CSS (nothing to load, a title on each bar for the exact figure), a share bar per
 * row, and the 7 / 30 / 90 day switch that writes `?days`.
 */

/** "12% vs the period before", up green, down red. `upIsGood` false flips the colours (errors, failures). */
export function Change({ now, before, upIsGood = true, className }: { now: number; before: number; upIsGood?: boolean; className?: string }) {
  const c = periodChange(now, before);
  if (c.kind === "none") return <span className={cn("text-xs text-bf-muted", className)}>no change</span>;
  if (c.kind === "new") return <span className={cn("text-xs text-bf-muted", className)}>none the period before</span>;
  if (c.kind === "same") {
    return (
      <span className={cn("inline-flex items-center gap-0.5 text-xs text-bf-muted", className)}>
        <MinusIcon className="size-3" /> same as the period before
      </span>
    );
  }
  const good = (c.kind === "up") === upIsGood;
  const Icon = c.kind === "up" ? ArrowUpRightIcon : ArrowDownRightIcon;
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-xs", good ? "text-bf-ok-ink" : "text-bf-danger-ink", className)}>
      <Icon className="size-3" /> {c.pct}% vs the period before
    </span>
  );
}

export type StatLayout = "stacked" | "inline" | "corner" | "accent";
export type StatTone = "brand" | "ok" | "warn" | "bad" | "ai" | "off";
const iconTones: Record<StatTone, string> = {
  brand: "bg-bf-brand-bg text-bf-brand-strong",
  ok: "bg-bf-ok-bg text-bf-ok-ink",
  warn: "bg-bf-warn-bg text-bf-warn-ink",
  bad: "bg-bf-danger-bg text-bf-danger-ink",
  ai: "bg-bf-ai-bg text-bf-ai-strong",
  off: "bg-bf-neutral-bg text-bf-neutral-ink",
};

/** The subtitle line's colour: muted for a plain note, or a status colour when the note is good or bad news. */
export type StatSubTone = "muted" | "brand" | "ok" | "warn" | "bad";
/** The colour of the accent layout's edge: the tone's text colour, drawn as a bar with bg-current. */
const accentTones: Record<StatTone, string> = {
  brand: "text-bf-brand-strong",
  ok: "text-bf-ok-ink",
  warn: "text-bf-warn-ink",
  bad: "text-bf-danger-ink",
  ai: "text-bf-ai-strong",
  off: "text-bf-neutral-ink",
};
const subTones: Record<StatSubTone, string> = {
  muted: "text-bf-muted",
  brand: "text-bf-brand-strong",
  ok: "text-bf-ok-ink",
  warn: "text-bf-warn-ink",
  bad: "text-bf-danger-ink",
};

/**
 * One figure: an icon in a tinted tile, its title (`label`), the number (`value`), then a subtitle line with its own
 * small icon (`subtitle`, `subIcon`, `subTone`: "3 due this week" with a clock, "2 late" in red with an alert), a
 * change line or a footnote, as needed. `href` makes the whole tile a link. Every part but label and value is optional.
 */
export function StatTile({
  icon,
  label,
  value,
  subtitle,
  subIcon,
  subTone = "muted",
  change,
  foot,
  tone = "brand",
  layout = "corner",
  href,
  className,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  /** A line under the number, e.g. "3 due this week". */
  subtitle?: React.ReactNode;
  /** A small icon before the subtitle (drawn at 14px, hidden from screen readers: the words carry the meaning). */
  subIcon?: React.ReactNode;
  subTone?: StatSubTone;
  change?: { now: number; before: number; upIsGood?: boolean };
  foot?: React.ReactNode;
  tone?: StatTone;
  /**
   * Products do not pass this: the default, "corner", is the one look every product uses, and rows go in `StatRow`.
   * The others stay for the few screens that cannot take it.
   * "stacked": icon and title, then the number, then the subtitle, one under the other.
   * "inline": the icon at the left, the title above, and the number and subtitle on one line beside it. About half
   * the height, for a row of tiles on a dashboard; the subtitle wraps under the number when the tile is narrow.
   * "corner" (default): the title and a large number at the left, the icon in the top-right corner, the subtitle underneath.
   * The title wraps to two lines rather than being cut off.
   * "accent": no icon tile; a coloured bar down the left edge and the icon small, before the title. The densest.
   */
  layout?: StatLayout;
  href?: string;
  className?: string;
}) {
  const inline = layout === "inline" || layout === "accent";
  const sub = subtitle ? (
    <p className={cn("flex items-center gap-1 text-xs", inline ? "min-w-0" : "mt-1", subTones[subTone])}>
      {subIcon && (
        <span aria-hidden className="shrink-0 [&_svg]:size-3.5">
          {subIcon}
        </span>
      )}
      <span>{subtitle}</span>
    </p>
  ) : null;
  const extras = (
    <>
      {change && <Change className="mt-1" {...change} />}
      {foot && <p className="mt-1 text-xs text-bf-muted">{foot}</p>}
    </>
  );

  let body: React.ReactNode;
  if (layout === "inline") {
    body = (
      <div className="flex items-center gap-3">
        {icon && <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5", iconTones[tone])}>{icon}</span>}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-bf-muted">{label}</p>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-2xl font-semibold leading-tight tabular-nums text-bf-ink">{value}</span>
            {sub}
          </div>
          {extras}
        </div>
      </div>
    );
  } else if (layout === "corner") {
    body = (
      <>
        <div className="flex items-start justify-between gap-3">
          <div className="@container min-w-0 flex-1">
            <p title={label} className="line-clamp-2 text-[13px] font-medium leading-tight text-bf-muted">{label}</p>
            <p className="mt-1 break-words text-lg font-semibold leading-none tabular-nums text-bf-ink @[7rem]:text-xl @[9rem]:text-2xl @[12rem]:text-3xl">{value}</p>
          </div>
          {icon && <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-[18px]", iconTones[tone])}>{icon}</span>}
        </div>
        {sub && <div className="mt-2.5">{sub}</div>}
        {extras}
      </>
    );
  } else if (layout === "accent") {
    body = (
      <div className="flex gap-3">
        <span data-accent aria-hidden className={cn("w-1 shrink-0 self-stretch rounded-full bg-current", accentTones[tone])} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-bf-muted">
            {icon && (
              <span aria-hidden className={cn("shrink-0 [&_svg]:size-3.5", accentTones[tone])}>
                {icon}
              </span>
            )}
            <span className="truncate">{label}</span>
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-2xl font-semibold leading-tight tabular-nums text-bf-ink">{value}</span>
            {sub}
          </div>
          {extras}
        </div>
      </div>
    );
  } else {
    body = (
      <>
        <div className="flex items-center gap-2.5">
          {icon && <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4", iconTones[tone])}>{icon}</span>}
          <span className="text-[13px] font-medium text-bf-muted">{label}</span>
        </div>
        <p className="mt-3 text-2xl font-semibold tabular-nums text-bf-ink">{value}</p>
        {sub}
        {extras}
      </>
    );
  }
  const pad = inline ? "p-3.5" : "p-4";
  if (href) {
    return (
      <a href={href} data-layout={layout} className={cn("block h-full rounded-2xl border border-bf-line bg-bf-surface transition-colors hover:border-bf-line-strong", pad, className)}>
        {body}
      </a>
    );
  }
  return (
    <Card data-layout={layout} className={cn("h-full", pad, className)}>
      {body}
    </Card>
  );
}

/** A titled card for a dashboard section, with an optional action (a link) on the right of the title. */
export function DashCard({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("p-4 sm:p-5", className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-bf-ink">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

export type BarKey = { key: string; label: string; color?: string };
const CHART = ["var(--bf-chart-1)", "var(--bf-chart-3)", "var(--bf-chart-2)", "var(--bf-chart-4)", "var(--bf-chart-5)"];

/**
 * Bars per point, one bar per key side by side (credited and used, say). Each bar's title carries the exact figures.
 * `format` turns a value into text (money, credits). A legend shows when there is more than one key.
 */
export function BarSeries({
  points,
  keys,
  format = (v) => String(v),
  label,
  height = 144,
  className,
}: {
  points: SeriesPoint[];
  keys: BarKey[];
  format?: (v: number) => string;
  /** The accessible name of the chart. */
  label: string;
  height?: number;
  className?: string;
}) {
  const max = Math.max(1, ...points.flatMap((p) => keys.map((k) => p.values[k.key] ?? 0)));
  const colour = (i: number) => keys[i].color ?? CHART[i % CHART.length];
  return (
    <div className={className}>
      {keys.length > 1 && (
        <div className="mb-2 flex flex-wrap gap-3 text-xs text-bf-muted">
          {keys.map((k, i) => (
            <span key={k.key} className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm" style={{ background: colour(i) }} /> {k.label}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-end gap-[3px]" style={{ height }} role="img" aria-label={label}>
        {points.map((p) => {
          const title = `${p.label}: ${keys.map((k) => `${k.label} ${format(p.values[k.key] ?? 0)}`).join(", ")}`;
          return (
            <div key={p.label} title={title} className="flex h-full min-w-[3px] flex-1 items-end gap-px">
              {keys.map((k, i) => {
                const v = p.values[k.key] ?? 0;
                return (
                  <div
                    key={k.key}
                    data-testid="bar"
                    className="flex-1 rounded-t-sm transition-opacity hover:opacity-80"
                    style={{ height: `${Math.max((v / max) * 100, v > 0 ? 4 : 1)}%`, background: colour(i), opacity: v > 0 ? 1 : 0.2 }}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
      {points.length > 0 && (
        <div className="mt-1.5 flex justify-between text-[11px] text-bf-muted">
          <span>{points[0].label}</span>
          <span>{points[points.length - 1].label}</span>
        </div>
      )}
    </div>
  );
}

const STAT_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-6",
};

/**
 * The drawn children, Fragments flattened and false/null dropped. A tile inside a Fragment gets the Fragment's key in front of
 * its own, so keys stay unique across the whole row. A component that itself renders several tiles counts as one.
 */
function drawnChildren(children: React.ReactNode, keyPrefix = ""): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  React.Children.toArray(children).forEach((child) => {
    if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment) {
      out.push(...drawnChildren(child.props.children, `${keyPrefix}${child.key ?? ""}`));
    } else if (React.isValidElement(child) && keyPrefix) {
      out.push(React.cloneElement(child, { key: `${keyPrefix}${child.key ?? ""}` }));
    } else {
      out.push(child);
    }
  });
  return out;
}

/**
 * A row of stat tiles. The one grid every product uses, so no page chooses its own columns: the number of columns follows
 * the number of tiles drawn (a `false` or `null` child, such as a tile shown only to some people, does not count, and
 * Fragments are looked into), one or two across on a phone depending on how many there are, and every tile as tall as
 * its cell. Draws nothing when there are no tiles. More than six wrap. `as="ul"` makes it a list (each tile in an item;
 * give `label` so it is announced). Count tiles as direct children: a component that renders several tiles counts as one.
 */
export function StatRow({
  children,
  className,
  as = "div",
  label,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "ul";
  label?: string;
}) {
  const tiles = drawnChildren(children);
  if (tiles.length === 0) return null;
  const classes = cn("grid gap-3", STAT_COLS[Math.min(tiles.length, 6)], className);
  if (as === "ul") {
    return (
      <ul aria-label={label} className={cn(classes, "list-none p-0")}>
        {tiles.map((tile, i) => (
          <li key={React.isValidElement(tile) && tile.key != null ? tile.key : i} className="min-w-0">
            {tile}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div role={label ? "group" : undefined} aria-label={label} className={cn(classes, "[&>*]:h-full")}>
      {tiles}
    </div>
  );
}

/** Rows with a label, a value and a bar showing each row's share of the largest (credits per product, tenants per product). */
export function ShareBars({
  rows,
  format = (v) => String(v),
  className,
}: {
  rows: { key: string; label: React.ReactNode; value: number; note?: React.ReactNode }[];
  format?: (v: number) => string;
  className?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <ul className={cn("space-y-3", className)}>
      {rows.map((r) => (
        <li key={r.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-bf-ink">{r.label}</span>
            <span className="shrink-0 tabular-nums font-medium text-bf-ink">{format(r.value)}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-bf-surface-alt">
            <div className="h-full rounded-full bg-bf-brand" style={{ width: `${Math.max((Math.abs(r.value) / max) * 100, r.value ? 2 : 0)}%` }} />
          </div>
          {r.note && <p className="mt-1 text-xs text-bf-muted">{r.note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** The period switch. Writes `?days` (the default is left out of the URL) and keeps every other param. */
export function PeriodSwitch({ value, options = [7, 30, 90], defaultDays = 30 }: { value: number; options?: number[]; defaultDays?: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const current = useSearchParams();
  const set = (days: number) => {
    const next = new URLSearchParams(current?.toString() ?? "");
    if (days === defaultDays) next.delete("days");
    else next.set("days", String(days));
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };
  return (
    <div className="inline-flex rounded-lg border border-bf-line bg-bf-surface p-0.5" role="group" aria-label="Period">
      {options.map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => set(d)}
          aria-pressed={value === d}
          className={cn(
            "rounded-md px-3 py-1 pointer-coarse:min-h-10 text-[13px] font-medium transition-colors",
            value === d ? "bg-bf-brand text-bf-on-brand" : "text-bf-copy hover:bg-bf-surface-alt",
          )}
        >
          {d} days
        </button>
      ))}
    </div>
  );
}
