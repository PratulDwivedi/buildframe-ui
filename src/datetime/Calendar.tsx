"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { Combobox } from "../combobox/Combobox";
import { daysInMonth, MONTH_NAMES } from "./parse";

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const toDate = (v: string) => new Date(`${v}T00:00:00Z`);
const toValue = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (v: string, n: number) => toValue(new Date(toDate(v).getTime() + n * 86400000));
/** The same day in another month, or that month's last day. */
function addMonths(v: string, n: number) {
  const [y, m, d] = v.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + n, 1));
  const day = Math.min(d, daysInMonth(first.getUTCFullYear(), first.getUTCMonth() + 1));
  return toValue(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), day)));
}
/** Monday is 0. */
const weekday = (v: string) => (toDate(v).getUTCDay() + 6) % 7;

/** One month. Arrows move by day and week, Page Up and Down by month, Home and End to the ends of the week. */
export function Calendar({
  value,
  today,
  min,
  max,
  large,
  required,
  onPick,
}: {
  value: string;
  today: string;
  min?: string;
  max?: string;
  /** Finger sized, for the phone sheet. */
  large?: boolean;
  required?: boolean;
  onPick: (value: string) => void;
}) {
  const clamp = (v: string) => (min && v < min ? min : max && v > max ? max : v);
  const [cursor, setCursor] = React.useState(() => value || clamp(today));
  const grid = React.useRef<HTMLTableElement>(null);
  // Focus follows the cursor on opening and on the keys, not on the header controls.
  const follow = React.useRef(true);
  React.useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${cursor}"]`)?.focus({ preventScroll: true });
  }, [cursor]);

  const year = Number(cursor.slice(0, 4));
  const month = Number(cursor.slice(5, 7));
  const outside = (v: string) => (!!min && v < min) || (!!max && v > max);

  const from = Math.min(year, min ? Number(min.slice(0, 4)) : 1930);
  const to = Math.max(year, max ? Number(max.slice(0, 4)) : Number(today.slice(0, 4)) + 20);
  const years = Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

  const first = `${cursor.slice(0, 7)}-01`;
  const cells: (string | null)[] = [
    ...Array<null>(weekday(first)).fill(null),
    ...Array.from({ length: daysInMonth(year, month) }, (_, i) => addDays(first, i)),
  ];
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  function onKey(e: React.KeyboardEvent) {
    const next =
      e.key === "ArrowLeft" ? addDays(cursor, -1)
      : e.key === "ArrowRight" ? addDays(cursor, 1)
      : e.key === "ArrowUp" ? addDays(cursor, -7)
      : e.key === "ArrowDown" ? addDays(cursor, 7)
      : e.key === "Home" ? addDays(cursor, -weekday(cursor))
      : e.key === "End" ? addDays(cursor, 6 - weekday(cursor))
      : e.key === "PageUp" ? addMonths(cursor, -1)
      : e.key === "PageDown" ? addMonths(cursor, 1)
      : null;
    if (!next) return;
    e.preventDefault();
    follow.current = true;
    setCursor(next);
  }

  // 44px targets in the phone sheet.
  const step = cn("grid shrink-0 place-items-center rounded-lg text-bf-muted hover:bg-bf-surface-alt hover:text-bf-ink", large ? "size-11" : "size-9");
  const foot = cn("rounded-lg px-3 py-2 text-sm font-semibold text-bf-brand-strong hover:bg-bf-surface-alt", large && "min-h-11 px-4");

  return (
    <div>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Previous month" className={step} onClick={() => setCursor(addMonths(cursor, -1))}>
          <ChevronLeftIcon className="size-4" />
        </button>
        <div className="min-w-0 flex-1">
          <Combobox
            aria-label="Month"
            required
            size="sm"
            className={large ? "h-11" : undefined}
            value={String(month)}
            // Short names fit the 300px panel; the full name still finds them.
            options={MONTH_NAMES.map((name, i) => ({ value: String(i + 1), label: name.slice(0, 3), search: name }))}
            onChange={(m) => setCursor(addMonths(cursor, Number(m) - month))}
          />
        </div>
        <div className="w-24 shrink-0">
          <Combobox
            aria-label="Year"
            required
            size="sm"
            className={large ? "h-11" : undefined}
            value={String(year)}
            options={years.map((y) => ({ value: y, label: y }))}
            onChange={(y) => setCursor(addMonths(cursor, (Number(y) - year) * 12))}
          />
        </div>
        <button type="button" aria-label="Next month" className={step} onClick={() => setCursor(addMonths(cursor, 1))}>
          <ChevronRightIcon className="size-4" />
        </button>
      </div>

      <table ref={grid} onKeyDown={onKey} className="mt-1 w-full table-fixed border-collapse text-sm">
        <thead>
          <tr>
            {WEEK.map((d) => (
              <th key={d} scope="col" className="py-1 text-xs font-semibold text-bf-muted">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((day, i) => (
                <td key={day ?? i} className="p-0 text-center">
                  {day && (
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === cursor ? 0 : -1}
                      aria-label={`${Number(day.slice(8))} ${MONTH_NAMES[month - 1]} ${year}`}
                      aria-pressed={day === value}
                      aria-current={day === today ? "date" : undefined}
                      aria-disabled={outside(day) || undefined}
                      onClick={() => !outside(day) && onPick(day)}
                      className={cn(
                        "w-full rounded-lg tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-bf-brand",
                        large ? "h-11" : "h-9",
                        day === value ? "bg-bf-brand font-semibold text-bf-on-brand" : "hover:bg-bf-surface-alt",
                        day === today && day !== value && "font-semibold text-bf-brand-strong ring-1 ring-inset ring-bf-brand/40",
                        outside(day) && "cursor-not-allowed opacity-35",
                      )}
                    >
                      {Number(day.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-1 flex justify-between border-t border-bf-line pt-1">
        <button type="button" className={cn(foot, outside(today) && "invisible")} onClick={() => onPick(today)}>
          Today
        </button>
        {!required && (
          <button type="button" className={foot} onClick={() => onPick("")}>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
