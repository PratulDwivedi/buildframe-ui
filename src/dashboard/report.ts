/**
 * What a report page (a dashboard, a website analytics page) needs besides its own words: the period in the address, how a
 * tile reads, the weekday by hour grid. Pure and free of React, so a server page can use it (also exported from
 * `@buildframe/ui/core`). Moved from Real Estate and Fleetsite, which had the same code.
 */

/** A calendar day as YYYY-MM-DD in the given time zone. */
export const dayIn = (date: Date, timeZone?: string): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

/** The periods offered as buttons, in days. */
export const PERIODS = [7, 30, 90] as const;
const MAX_DAYS = 180;
export type Period = { from: string; to: string; days: number; custom: boolean };

const DAY = 86_400_000;
/** The day as a number, or null when it is not a real calendar day written yyyy-mm-dd. */
function dayNumber(v: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const ms = Date.parse(`${v}T00:00:00Z`);
  return Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== v ? null : ms / DAY;
}
const dayText = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

/** `?from&to` when it is a sensible range of up to 180 days ending by today, else `?days` (7, 30 or 90; 30 when unsaid). */
export function parsePeriod(sp: Record<string, string | string[] | undefined>, today: string): Period {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const end = dayNumber(today)!;
  const from = dayNumber(one(sp.from));
  const to = dayNumber(one(sp.to));
  if (from !== null && to !== null && from <= to && to <= end && to - from < MAX_DAYS) {
    return { from: dayText(from), to: dayText(to), days: to - from + 1, custom: true };
  }
  const asked = Number(one(sp.days));
  const days = (PERIODS as readonly number[]).includes(asked) ? asked : 30;
  return { from: dayText(end - days + 1), to: today, days, custom: false };
}

/** A tab of a report page, keeping the period. The first tab (overview) and the 30 day default stay out of the address. */
export function periodHref(path: string, period: Period, tab: string): string {
  const q = new URLSearchParams(period.custom ? { from: period.from, to: period.to } : period.days === 30 ? {} : { days: String(period.days) });
  if (tab !== "overview") q.set("tab", tab);
  return q.size ? `${path}?${q}` : path;
}

/** One headline figure: now, the period before, and for a rate the whole it is a part of. `null` when the person may not see it. */
export type Figure = { now: number | null; before?: number | null; of?: number | null };

const count = (n: number) => n.toLocaleString("en-IN");

/** "2026-11-23" as "23 Nov 2026". */
export const dayLong = (v: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${v}T00:00:00Z`));

/** A share as a percentage only when the base is large enough to mean something. */
export function rateText(part: number, whole: number): string {
  if (!whole) return "None yet";
  return whole < 20 ? `${count(part)} of ${count(whole)}` : `${Math.round((part / whole) * 100)}%`;
}

/**
 * A tile's text. "count" and "rate" are built in; any other format goes to `custom` (a product's money or hours), which
 * returns the text, or null to fall back to a plain count.
 */
export function tileText(f: Figure, format: string = "count", custom?: (n: number, format: string) => string | null): string {
  if (format === "rate") return rateText(Number(f.now ?? 0), Number(f.of ?? 0));
  if (f.now === null || f.now === undefined) return "None yet";
  const n = Number(f.now);
  return (format !== "count" ? custom?.(n, format) : null) ?? count(n);
}

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const hourText = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;

/** Views by weekday (Monday first, `dow` 1 to 7) and hour, with the largest cell and where it is. */
export function heatGrid(hours: { dow: number; hour: number; n: number }[]) {
  const rows = WEEKDAYS.map((day) => ({ day, cells: Array<number>(24).fill(0) }));
  let max = 0;
  let busiest: string | null = null;
  for (const { dow, hour, n } of hours) {
    const row = rows[dow - 1];
    if (!row || hour < 0 || hour > 23) continue;
    row.cells[hour] = n;
    if (n > max) {
      max = n;
      busiest = `${row.day}, ${hourText(hour)}`;
    }
  }
  return { rows, max, busiest };
}
