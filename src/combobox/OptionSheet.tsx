"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { XIcon } from "lucide-react";
import { isPhone } from "../datetime/PickerPanel";

function subscribe(cb: () => void) {
  const m = typeof window !== "undefined" ? window.matchMedia?.("(max-width: 639px)") : undefined;
  m?.addEventListener?.("change", cb);
  return () => m?.removeEventListener?.("change", cb);
}

/** True on a phone width screen (under 640px); false while rendering on the server. */
export function usePhone() {
  return React.useSyncExternalStore(subscribe, isPhone, () => false);
}

/**
 * Where a dropdown's list is drawn on a phone: a sheet from the bottom with a title, a search box and a Close
 * (or Done) button, the same shape as the date picker's. A popover under a small field is hard to hit with a thumb
 * and the keyboard covers it. Portalled to <body>.
 */
export function OptionSheet({
  title,
  field,
  search,
  done,
  sheetRef,
  onClose,
  children,
}: {
  title: string;
  /** The closed field. Its own <label>, wherever a form drew it, names the sheet before `title` does. */
  field?: React.RefObject<HTMLInputElement | null>;
  /** The search box, drawn under the title. */
  search: React.ReactNode;
  /** A pick-many list says Done instead of showing a cross. */
  done?: boolean;
  sheetRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [named, setNamed] = React.useState<string>();
  React.useLayoutEffect(() => {
    // Without the required star a form adds to its label.
    setNamed(field?.current?.labels?.[0]?.textContent?.replace(/\s*\*\s*$/, "").trim() || undefined);
  }, [field]);
  const heading = named ?? title;

  // The sheet takes the focus, not the search box: the keyboard would cover half the list.
  React.useEffect(() => {
    const box = sheetRef.current;
    if (box && !box.contains(document.activeElement)) box.focus({ preventScroll: true });
  }, [sheetRef]);

  return createPortal(
    <>
      <div aria-hidden onClick={onClose} className="fixed inset-0 z-[80] bg-black/40" />
      <div
        ref={sheetRef}
        role="dialog"
        aria-label={heading}
        tabIndex={-1}
        data-sheet
        onKeyDown={(e) => {
          if (e.key !== "Escape" || e.defaultPrevented) return;
          // Marked handled, so a SlideOver around the field does not also close.
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }}
        className="fixed inset-x-0 bottom-0 z-[80] flex max-h-[85dvh] flex-col rounded-t-2xl border border-bf-line bg-bf-surface pb-[max(0.75rem,env(safe-area-inset-bottom))] text-bf-copy shadow-[var(--bf-shadow-pop)] outline-none"
      >
        <div className="flex items-center justify-between px-4 pt-2">
          <p className="min-w-0 truncate text-sm font-semibold text-bf-ink">{heading}</p>
          {done ? (
            <button type="button" onClick={onClose} className="h-11 rounded-lg px-3 text-sm font-semibold text-bf-brand-strong">
              Done
            </button>
          ) : (
            <button type="button" aria-label="Close" onClick={onClose} className="grid size-11 place-items-center rounded-lg text-bf-muted">
              <XIcon className="size-5" />
            </button>
          )}
        </div>
        <div className="px-3 pb-2">{search}</div>
        {children}
      </div>
    </>,
    document.body,
  );
}
