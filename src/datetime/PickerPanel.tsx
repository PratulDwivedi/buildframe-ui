"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { XIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { viewport } from "../combobox/position";

export const isPhone = () => typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 639px)").matches;

/**
 * Where a calendar or a time list is drawn: under its field on a wide screen (above when there is no room),
 * a sheet from the bottom on a phone. Portalled to <body>, so no card or table clips it.
 */
export function PickerPanel({
  sheet,
  anchor,
  title,
  width,
  panelRef,
  onClose,
  onEscape,
  children,
}: {
  sheet: boolean;
  anchor: React.RefObject<HTMLElement | null>;
  title: string;
  width: number;
  panelRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onEscape: () => void;
  children: React.ReactNode;
}) {
  const [pos, setPos] = React.useState<{ top: number; left: number; width: number } | null>(null);

  React.useLayoutEffect(() => {
    if (sheet) return;
    const place = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const view = viewport();
      const w = Math.min(width, view.right - view.left - 16);
      const h = panelRef.current?.offsetHeight ?? 0;
      const below = r.bottom + 4;
      const top = below + h <= view.bottom - 8 ? below : Math.max(view.top + 8, r.top - 4 - h);
      const left = Math.max(view.left + 8, Math.min(r.left, view.right - w - 8));
      setPos((p) => (p && p.top === top && p.left === left && p.width === w ? p : { top, left, width: w }));
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  });

  // A sheet takes the focus unless something in it (the calendar's day) already has.
  React.useEffect(() => {
    const box = panelRef.current;
    if (sheet && box && !box.contains(document.activeElement)) box.focus({ preventScroll: true });
  }, [sheet, panelRef]);

  /** Tab goes round inside: the panel sits at the end of <body>, so leaving it would lose the person's place. */
  function trap(e: React.KeyboardEvent) {
    const items = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"]),input:not([disabled])') ?? [],
    );
    if (items.length === 0) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at + 1) % items.length;
    e.preventDefault();
    items[next].focus();
  }

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      tabIndex={-1}
      aria-label={title}
      data-sheet={sheet || undefined}
      // Marked handled, so a SlideOver around the field does not also close.
      onKeyDown={(e) => {
        if (e.key === "Tab") return trap(e);
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault();
        e.stopPropagation();
        onEscape();
      }}
      style={sheet ? undefined : { position: "fixed", top: pos?.top ?? 0, left: pos?.left ?? 0, width: pos?.width ?? width }}
      className={cn(
        "z-[80] outline-none border border-bf-line bg-bf-surface text-bf-copy shadow-[var(--bf-shadow-pop)]",
        sheet
          ? "fixed inset-x-0 bottom-0 max-h-[85dvh] overflow-auto rounded-t-2xl px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          : "rounded-xl p-2",
      )}
    >
      {sheet && (
        <div className="mb-1 flex items-center justify-between">
          <p className="px-1 text-sm font-semibold text-bf-ink">{title}</p>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-11 place-items-center rounded-lg text-bf-muted">
            <XIcon className="size-5" />
          </button>
        </div>
      )}
      {children}
    </div>
  );

  return createPortal(
    sheet ? (
      <>
        <div aria-hidden onClick={onClose} className="fixed inset-0 z-[80] bg-black/40" />
        {panel}
      </>
    ) : (
      panel
    ),
    document.body,
  );
}
