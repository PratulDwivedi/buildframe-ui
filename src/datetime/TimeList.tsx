"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { formatTimeText } from "./parse";

export const SLOTS = Array.from({ length: 96 }, (_, i) => {
  const h = String(Math.floor(i / 4)).padStart(2, "0");
  return `${h}:${String((i % 4) * 15).padStart(2, "0")}`;
});

/** The slot at or just before a time; 08:00 when there is none. */
export const slotFor = (value: string) =>
  value ? Number(value.slice(0, 2)) * 4 + Math.floor(Number(value.slice(3, 5)) / 15) : 32;

/** Quarter hours. The text box keeps the focus and drives it with the arrow keys. */
export function TimeList({
  id,
  value,
  format,
  active,
  min,
  max,
  large,
  onActive,
  onPick,
}: {
  id: string;
  value: string;
  format: string;
  active: number;
  min?: string;
  max?: string;
  large?: boolean;
  onActive: (index: number) => void;
  onPick: (value: string) => void;
}) {
  const list = React.useRef<HTMLUListElement>(null);
  const opened = React.useRef(false);
  // Scrolls the list only: scrollIntoView would move the page behind it too.
  React.useLayoutEffect(() => {
    const box = list.current;
    const row = box?.children[active] as HTMLElement | undefined;
    if (!box || !row) return;
    // On opening, the current time sits in the middle, with earlier and later ones in view.
    if (!opened.current) {
      opened.current = true;
      box.scrollTop = row.offsetTop - (box.clientHeight - row.offsetHeight) / 2;
    } else if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight;
  }, [active]);

  return (
    <ul ref={list} id={id} role="listbox" aria-label="Times" className={cn("relative overflow-auto", large ? "max-h-[55dvh]" : "max-h-64")}>
      {SLOTS.map((slot, i) => {
        const outside = (!!min && slot < min) || (!!max && slot > max);
        return (
          <li
            key={slot}
            id={`${id}-${i}`}
            role="option"
            aria-selected={slot === value}
            aria-disabled={outside || undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => !outside && onPick(slot)}
            onMouseEnter={() => onActive(i)}
            className={cn(
              "cursor-pointer rounded-lg px-3 text-center text-sm tabular-nums",
              large ? "py-3" : "py-2",
              i === active && "bg-bf-surface-alt",
              slot === value ? "font-semibold text-bf-brand-strong" : "text-bf-copy",
              outside && "cursor-not-allowed opacity-35",
            )}
          >
            {formatTimeText(slot, format)}
          </li>
        );
      })}
    </ul>
  );
}
