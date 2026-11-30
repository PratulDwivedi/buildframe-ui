// What a person typed, as the value the app stores. Plain functions with no React: safe on a server too.
// Values: a date is "yyyy-mm-dd", a time is "HH:mm" (24 hour). "" is an empty box, null is text that cannot be read.

export type DateFormat = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD" | "DD MMM YYYY";
export type TimeFormat = "12h" | "24h";

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
];

const pad = (n: number) => String(n).padStart(2, "0");

/** The calendar date in a time zone. An unknown zone falls back to the device's. */
export function todayIn(timeZone?: string, now: Date = new Date()): string {
  const read = (zone?: string) =>
    Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" })
        .formatToParts(now)
        .map((p) => [p.type, p.value]),
    );
  let p: Record<string, string>;
  try {
    p = read(timeZone);
  } catch {
    p = read();
  }
  return `${p.year}-${p.month}-${p.day}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function build(y: number, m: number, d: number): string | null {
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** No year is this year. Two digits are 20yy up to 20 years ahead, otherwise 19yy (births, old licences). */
function readYear(text: string | undefined, thisYear: number): number | null {
  if (text === undefined) return thisYear;
  if (text.length === 4) return Number(text);
  if (text.length !== 2) return null;
  const y = 2000 + Number(text);
  return y > thisYear + 20 ? y - 100 : y;
}

/** "dec", "Decem" and "December" are 12; two letters are not enough. */
function monthNumber(word: string): number | null {
  if (word.length < 3) return null;
  const at = MONTH_NAMES.findIndex((n) => n.toLowerCase().startsWith(word));
  return at < 0 ? null : at + 1;
}

export function parseDate(typed: string, format: string, today: string): string | null {
  const s = typed.trim().toLowerCase();
  if (!s) return "";
  const thisYear = Number(today.slice(0, 4));
  const make = (yearText: string | undefined, month: number | null, day: string) => {
    const y = readYear(yearText, thisYear);
    return y === null || month === null ? null : build(y, month, Number(day));
  };

  // A month in words says which part is which, whatever the format: "1 dec 2026", "dec 1, 2026".
  let m = /^(\d{1,2})[\s./-]*([a-z]+)(?:[\s.,/-]*(\d{2}|\d{4}))?$/.exec(s);
  if (m) return make(m[3], monthNumber(m[2]), m[1]);
  m = /^([a-z]+)[\s./-]*(\d{1,2})(?:[\s.,/-]+(\d{2}|\d{4}))?$/.exec(s);
  if (m) return make(m[3], monthNumber(m[1]), m[2]);

  // Year first with separators is read the same everywhere.
  m = /^(\d{4})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{1,2})$/.exec(s);
  if (m) return make(m[1], Number(m[2]), m[3]);

  const order = format === "MM/DD/YYYY" ? "mdy" : format === "YYYY-MM-DD" ? "ymd" : "dmy";
  let parts: string[];
  if (/^\d+$/.test(s)) {
    // Digits only, as a phone's number keypad gives them.
    if (s.length === 4) parts = [s.slice(0, 2), s.slice(2)];
    else if (s.length === 6) parts = [s.slice(0, 2), s.slice(2, 4), s.slice(4)];
    else if (s.length === 8) parts = order === "ymd" ? [s.slice(0, 4), s.slice(4, 6), s.slice(6)] : [s.slice(0, 2), s.slice(2, 4), s.slice(4)];
    else return null;
  } else {
    if (!/^\d+(?:\s*[./\s-]\s*\d+){1,2}$/.test(s)) return null;
    parts = s.split(/[\s./-]+/);
  }

  if (order === "ymd") {
    const [year, month, day] = parts.length === 3 ? parts : [undefined, ...parts];
    if (day!.length > 2 || month!.length > 2) return null;
    return make(year, Number(month), day!);
  }
  const [a, b, year] = parts;
  if (a.length > 2 || b.length > 2) return null;
  const [day, month] = order === "dmy" ? [a, b] : [b, a];
  return make(year, Number(month), day);
}

export function formatDateText(value: string, format: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return "";
  const [, y, mo, d] = m;
  switch (format) {
    case "MM/DD/YYYY": return `${mo}/${d}/${y}`;
    case "YYYY-MM-DD": return `${y}-${mo}-${d}`;
    case "DD MMM YYYY": return `${d} ${MONTH_NAMES[Number(mo) - 1].slice(0, 3)} ${y}`;
    default: return `${d}/${mo}/${y}`;
  }
}

/** The placeholder: the format in lower case. */
export function datePlaceholder(format: string): string {
  const known = ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", "DD MMM YYYY"];
  return (known.includes(format) ? format : known[0]).toLowerCase();
}

/** Without AM or PM the number is on the 24 hour clock: nothing is guessed. */
export function parseTime(typed: string): string | null {
  const s = typed.trim().toLowerCase();
  if (!s) return "";
  const m = /^(\d{1,2})(?:[:.\s]?(\d{2}))?\s*(a\.?(?:m\.?)?|p\.?(?:m\.?)?)?$/.exec(s);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (min > 59) return null;
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (m[3].startsWith("p") ? 12 : 0);
  } else if (h > 23) return null;
  return `${pad(h)}:${pad(min)}`;
}

export function formatTimeText(value: string, format: string): string {
  const m = /^(\d{2}):(\d{2})/.exec(value);
  if (!m) return "";
  const h = Number(m[1]);
  if (format === "24h") return `${m[1]}:${m[2]}`;
  return `${pad(h % 12 || 12)}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}

export function toggleMeridiem(value: string): string {
  const h = (Number(value.slice(0, 2)) + 12) % 24;
  return `${pad(h)}${value.slice(2)}`;
}
