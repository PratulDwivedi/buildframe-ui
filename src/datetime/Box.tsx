"use client";

import * as React from "react";
import { CalendarIcon, ClockIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { inputClass } from "../primitives/Field";
import { Calendar } from "./Calendar";
import { SLOTS, slotFor, TimeList } from "./TimeList";
import { isPhone, PickerPanel } from "./PickerPanel";
import { datePlaceholder, formatDateText, formatTimeText, toggleMeridiem } from "./parse";

export interface BoxProps {
  kind: "date" | "time";
  id: string;
  /** For a box with no visible <label>. */
  ariaLabel?: string;
  title: string;
  text: string;
  /** The text read: a value, "" when empty, null when unreadable. */
  value: string | null;
  format: string;
  today: string;
  min?: string;
  max?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Why the form must not be sent. Set on the input whether or not it is shown yet. */
  problem: string;
  invalid: boolean;
  describedBy?: string;
  className?: string;
  onType: (text: string) => void;
  /** The person is done with the box: rewrite it and report. With a value after a pick. */
  onDone: (text?: string) => void;
  onLeave: () => void;
  onInvalid: () => void;
}

/** A text box with its picker button. Typing is always possible; the picker is a second way. */
export function Box(p: BoxProps) {
  const date = p.kind === "date";
  const [open, setOpen] = React.useState<null | { sheet: boolean }>(null);
  const [active, setActive] = React.useState(32);
  const wrap = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const opening = React.useRef(false);
  const listId = `${p.id}-times`;
  const locked = !!p.disabled || !!p.readOnly;
  const value = p.value ?? "";

  React.useLayoutEffect(() => {
    input.current?.setCustomValidity(p.problem);
  }, [p.problem]);

  function openPicker() {
    if (locked) return;
    const sheet = isPhone();
    // The keyboard would cover the sheet.
    if (sheet) {
      opening.current = true;
      input.current?.blur();
      opening.current = false;
    }
    setActive(slotFor(value));
    setOpen({ sheet });
  }

  /** Closes and hands the focus back; on a phone to the button, so the keyboard stays away. */
  function close(sheet: boolean) {
    setOpen(null);
    (sheet ? button : input).current?.focus();
  }

  function pick(next: string) {
    const sheet = !!open?.sheet;
    p.onDone(next === "" ? "" : date ? formatDateText(next, p.format) : formatTimeText(next, p.format));
    close(sheet);
  }

  React.useEffect(() => {
    if (!open || open.sheet) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Element;
      // The month and year lists are drawn outside the panel.
      if (wrap.current?.contains(t) || panel.current?.contains(t) || t.closest?.('[role="listbox"]')) return;
      setOpen(null);
      p.onLeave();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  });

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(null);
    } else if (!open && e.key === "ArrowDown") {
      e.preventDefault();
      openPicker();
    } else if (open && !date && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setActive((i) => Math.max(0, Math.min(SLOTS.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (open && !date && e.key === "Enter") {
      e.preventDefault();
      pick(SLOTS[active]);
    } else if (e.key === "Enter") {
      // No preventDefault: Enter still sends the form.
      p.onDone();
    } else if (e.key === "Tab") setOpen(null);
  }

  const meridiem = !date && p.format !== "24h";
  const iconButton = "flex h-full w-9 items-center justify-center text-bf-muted hover:text-bf-ink disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:w-11";
  const Icon = date ? CalendarIcon : ClockIcon;

  return (
    <div ref={wrap} className="relative min-w-0">
      <input
        ref={input}
        id={p.id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={p.ariaLabel}
        aria-required={p.required || undefined}
        aria-invalid={p.invalid || undefined}
        aria-describedby={p.describedBy}
        aria-activedescendant={open && !date ? `${listId}-${active}` : undefined}
        disabled={p.disabled}
        readOnly={p.readOnly}
        placeholder={date ? datePlaceholder(p.format) : "hh:mm"}
        value={p.text}
        onChange={(e) => {
          p.onType(e.target.value);
          setOpen(null);
        }}
        onFocus={(e) => e.target.select()}
        onBlur={() => {
          p.onDone();
          // Going to the picker is not leaving the field.
          if (!open && !opening.current) p.onLeave();
        }}
        onKeyDown={onKeyDown}
        onInvalid={p.onInvalid}
        className={cn(inputClass, "tabular-nums", meridiem ? "pr-[4.75rem] pointer-coarse:pr-[5.5rem]" : "pr-9 pointer-coarse:pr-11", p.className)}
      />
      <div className="absolute inset-y-0 right-0 flex items-center">
        {meridiem && (
          <button
            type="button"
            // Out of the Tab order, as the Combobox's arrow is: typing "p" and ArrowDown do the same from the box.
            tabIndex={-1}
            aria-label="Switch AM or PM"
            disabled={locked || !value}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => p.onDone(formatTimeText(toggleMeridiem(value), p.format))}
            className={cn(iconButton, "flex-col text-[9px] font-bold leading-[1.15]")}
          >
            {/* The half that is on stands out, so AM or PM can be told even where the box is too narrow for the whole time. */}
            {(["AM", "PM"] as const).map((half) => {
              const on = !!value && (value < "12:00") === (half === "AM");
              return (
                <span key={half} aria-hidden data-on={on || undefined} className={cn(on ? "text-bf-brand-strong" : value && "opacity-50")}>
                  {half}
                </span>
              );
            })}
          </button>
        )}
        <button
          ref={button}
          type="button"
          tabIndex={-1}
          aria-label={date ? "Open calendar" : "Choose time"}
          aria-expanded={!!open}
          disabled={locked}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => (open ? setOpen(null) : openPicker())}
          className={iconButton}
        >
          <Icon className="size-4" />
        </button>
      </div>

      {open && !locked && (
        <PickerPanel
          sheet={open.sheet}
          anchor={wrap}
          panelRef={panel}
          title={p.title}
          width={date ? 304 : 176}
          onClose={() => {
            close(open.sheet);
            p.onLeave();
          }}
          onEscape={() => close(open.sheet)}
        >
          {date ? (
            <Calendar value={value} today={p.today} min={p.min} max={p.max} large={open.sheet} required={p.required} onPick={pick} />
          ) : (
            <TimeList id={listId} value={value} format={p.format} active={active} min={p.min} max={p.max} large={open.sheet} onActive={setActive} onPick={pick} />
          )}
        </PickerPanel>
      )}
    </div>
  );
}
