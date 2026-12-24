"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Box } from "./Box";
import { useDateSettings } from "./context";
import { formatDateText, formatTimeText, parseDate, parseTime, todayIn } from "./parse";

export interface DateInputProps {
  id?: string;
  /** Posts through a hidden input, so it drops into a FormData form like the input it replaces. */
  name?: string;
  /** "yyyy-mm-dd", "HH:mm" or "yyyy-mm-ddTHH:mm" by field. With `onChange` for controlled use. */
  value?: string;
  defaultValue?: string;
  /** A complete value or "", when a box is left or something is picked. Never per keystroke, never for unreadable text. */
  onChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  min?: string;
  max?: string;
  /** Override the provider's. */
  dateFormat?: string;
  timeFormat?: string;
  /** "yyyy-mm-dd". Worked out from the provider's time zone when not given. */
  today?: string;
  /** Names the picker and, on DateTimeField, the time box ("Pickup time"). */
  label?: string;
  "aria-label"?: string;
  /** Set by `Field` when it has an error. */
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  "aria-describedby"?: string;
  /** The form's own complaint about this value ("cannot end before it starts"). Shown at once, and blocks the form. */
  error?: string | null;
  /** Extra classes for the text boxes. */
  className?: string;
}

type Kind = "date" | "time";

function Fields({ kinds, ...p }: DateInputProps & { kinds: Kind[] }) {
  const settings = useDateSettings();
  const dateFormat = p.dateFormat ?? settings.dateFormat ?? "DD/MM/YYYY";
  const timeFormat = p.timeFormat ?? settings.timeFormat ?? "12h";
  const today = p.today ?? todayIn(settings.timeZone);
  const auto = React.useId();
  const id = p.id ?? `bf-dt-${auto.replace(/:/g, "")}`;
  const errorId = `${id}-error`;
  const both = kinds.length === 2;

  const parts = (v: string | undefined) => (both ? (v ?? "").split("T") : [v ?? ""]);
  const write = (kind: Kind, v: string) => (kind === "date" ? formatDateText(v, dateFormat) : formatTimeText(v, timeFormat));
  const read = (kind: Kind, text: string) => (kind === "date" ? parseDate(text, dateFormat, today) : parseTime(text));
  const textsFor = (v: string | undefined) => kinds.map((k, i) => write(k, parts(v)[i] ?? ""));
  const join = (values: (string | null)[]) => (values.every(Boolean) ? values.join("T") : "");

  const controlled = p.value !== undefined;
  const [texts, setTexts] = React.useState(() => textsFor(p.value ?? p.defaultValue));
  const [reported, setReported] = React.useState(p.value ?? p.defaultValue ?? "");
  const [seen, setSeen] = React.useState(p.value);
  const [left, setLeft] = React.useState(() => kinds.map(() => false));

  // A value set from outside replaces what is shown; the parent echoing our own report does not.
  if (p.value !== seen) {
    setSeen(p.value);
    if (p.value !== undefined && p.value !== reported) {
      setReported(p.value);
      setTexts(textsFor(p.value));
    }
  }

  // React 19 resets a form once its action returns, refused or not: show the latest default again.
  const root = React.useRef<HTMLDivElement>(null);
  const restore = React.useRef(() => {});
  React.useLayoutEffect(() => {
    restore.current = () => {
      if (controlled) return;
      setTexts(textsFor(p.defaultValue));
      setReported(p.defaultValue ?? "");
      setLeft(kinds.map(() => false));
    };
  });
  React.useEffect(() => {
    const form = root.current?.closest("form");
    if (!form) return;
    // After the reset has happened, and after this render's default has arrived.
    const onReset = () => setTimeout(() => restore.current());
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  const values = kinds.map((k, i) => read(k, texts[i]));
  const whole = join(values);

  const minParts = p.min ? parts(p.min) : [];
  const maxParts = p.max ? parts(p.max) : [];
  /** The limit for one box: a time limit applies only on the limiting day. */
  const limit = (i: number, from: string[]) => (i === 0 || values[0] === from[0] ? from[i] : undefined);

  const problems = kinds.map((k, i) => {
    if (p.disabled || p.readOnly) return "";
    const v = values[i];
    if (v === null) return `Not a valid ${k}`;
    if (v === "") return p.required || texts.some((t) => t.trim()) ? `Enter the ${k}` : "";
    const low = limit(i, minParts);
    const high = limit(i, maxParts);
    const when = k === "date" ? ["on or after", "on or before"] : ["at or after", "at or before"];
    if (low && v < low) return `Pick a ${k} ${when[0]} ${write(k, low)}`;
    if (high && v > high) return `Pick a ${k} ${when[1]} ${write(k, high)}`;
    return "";
  });
  // The form's complaint goes on the first box, and only once the boxes themselves have nothing to say.
  const outside = p.error && !problems.some(Boolean) ? p.error : "";
  if (outside) problems[0] = outside;
  const visible = problems.map((m, i) => !!m && (left[i] || m === outside));
  const shown = visible.indexOf(true);

  function done(i: number, picked?: string) {
    const next = [...texts];
    if (picked !== undefined) next[i] = picked;
    const nextValues = kinds.map((k, j) => read(k, next[j]));
    setTexts(next.map((t, j) => (nextValues[j] ? write(kinds[j], nextValues[j]!) : t)));
    if (nextValues.some((v) => v === null)) return;
    const value = join(nextValues);
    if (value === reported) return;
    setReported(value);
    p.onChange?.(value);
  }
  const leave = (i: number) => setLeft((l) => l.map((was, j) => was || j === i));

  return (
    <div ref={root} className="min-w-0">
      {p.name && <input type="hidden" name={p.name} value={whole} disabled={p.disabled} />}
      {/* Side by side only where each box shows its whole value: the time box needs 160px with a mouse, and 172px with
          a finger (wider buttons, 16px text). Narrower than that, the time goes under the date. */}
      <div
        className={cn(
          both && "grid gap-2 grid-cols-[repeat(auto-fit,minmax(min(10.5rem,100%),1fr))] pointer-coarse:grid-cols-[repeat(auto-fit,minmax(min(11.5rem,100%),1fr))]",
        )}
      >
        {kinds.map((kind, i) => {
          const time = both && kind === "time";
          const name = p.label ?? p["aria-label"];
          return (
            <Box
              key={kind}
              kind={kind}
              id={i === 0 ? id : `${id}-time`}
              ariaLabel={time ? (name ? `${name} time` : "Time") : p["aria-label"]}
              title={name ? (both ? `${name} ${kind}` : name) : kind === "date" ? "Choose date" : "Choose time"}
              text={texts[i]}
              value={values[i]}
              format={kind === "date" ? dateFormat : timeFormat}
              today={today}
              min={limit(i, minParts)}
              max={limit(i, maxParts)}
              required={p.required}
              disabled={p.disabled}
              readOnly={p.readOnly}
              problem={problems[i]}
              invalid={visible[i] || (i === 0 && !!p["aria-invalid"] && p["aria-invalid"] !== "false")}
              describedBy={[p["aria-describedby"], shown >= 0 ? errorId : ""].filter(Boolean).join(" ") || undefined}
              className={p.className}
              onType={(text) => {
                setTexts((t) => t.map((was, j) => (j === i ? text : was)));
                // Quiet while someone is typing.
                setLeft((l) => l.map((was, j) => (j === i ? false : was)));
              }}
              onDone={(picked) => done(i, picked)}
              onLeave={() => leave(i)}
              onInvalid={() => leave(i)}
            />
          );
        })}
      </div>
      {shown >= 0 && (
        <p id={errorId} className="mt-1 text-xs font-semibold text-bf-danger-ink">
          {problems[shown]}
        </p>
      )}
    </div>
  );
}

/** A date, typed or picked, shown in the organisation's format in every browser. */
export function DateField(props: DateInputProps) {
  return <Fields {...props} kinds={["date"]} />;
}

/** A time of day, typed or picked from quarter hours. */
export function TimeField(props: DateInputProps) {
  return <Fields {...props} kinds={["time"]} />;
}

/** A date box and a time box that post one "yyyy-mm-ddTHH:mm", as `datetime-local` did. */
export function DateTimeField(props: DateInputProps) {
  return <Fields {...props} kinds={["date", "time"]} />;
}
