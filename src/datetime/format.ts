// Printing dates and times the way an organisation writes them. No React, no browser: safe on a server, in an
// export or in a message. The same input gives the same text on both sides, because the zone is explicit.
import { daysInMonth, formatDateText, formatTimeText } from "./parse";

export interface DateFormatSettings {
  dateFormat?: string;
  timeFormat?: string;
  /** The zone a moment is shown in, e.g. "Asia/Kolkata". The device's when not given. */
  timeZone?: string;
}

/** An ISO timestamp, a Date, a plain "yyyy-mm-dd", or (for `time`) "HH:mm". */
export type DateInputValue = string | Date | null | undefined;

const NOTHING = "—";

export function makeDateFormatter({ dateFormat = "DD/MM/YYYY", timeFormat = "12h", timeZone }: DateFormatSettings = {}) {
  /** The date and time of a value as "yyyy-mm-dd" and "HH:mm"; null when it is not one. */
  function split(v: DateInputValue): { date: string; time: string } | null {
    if (!v) return null;
    if (typeof v === "string") {
      // A plain date or time is already local: converting it would move it to another day.
      const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      if (day) {
        const [y, m, d] = [Number(day[1]), Number(day[2]), Number(day[3])];
        return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m) ? { date: v, time: "" } : null;
      }
      const clock = /^([01]\d|2[0-3]):([0-5]\d)(?::\d{2}(?:\.\d+)?)?$/.exec(v);
      if (clock) return { date: "", time: `${clock[1]}:${clock[2]}` };
    }
    const at = v instanceof Date ? v : new Date(v);
    if (Number.isNaN(at.getTime())) return null;
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      })
        .formatToParts(at)
        .map((x) => [x.type, x.value]),
    );
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
  }

  const date = (v: DateInputValue) => formatDateText(split(v)?.date ?? "", dateFormat) || NOTHING;
  const time = (v: DateInputValue) => formatTimeText(split(v)?.time ?? "", timeFormat) || NOTHING;
  return {
    date,
    time,
    /** A plain date has no time, so only the date is printed. */
    dateTime: (v: DateInputValue) => {
      const p = split(v);
      if (!p?.date) return NOTHING;
      return p.time ? `${date(v)}, ${time(v)}` : date(v);
    },
  };
}

export type DateFormatter = ReturnType<typeof makeDateFormatter>;
