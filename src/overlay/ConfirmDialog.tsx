"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { Button } from "../primitives/Button";

/**
 * A small "are you sure" dialog, in place of `window.confirm` and of each product's own copy. A bottom sheet on a
 * phone, a centred card on a desktop. Portalled to <body>, Escape and a click outside cancel (not while pending),
 * Tab stays inside, focus returns to where it was. A danger action starts on Cancel so Enter never deletes by accident.
 *
 * Two ways to use it:
 *   - `<ConfirmDialog open title onConfirm onCancel />` when you hold the state yourself;
 *   - `const { confirm, dialog } = useConfirm()`, then `if (!(await confirm({ title }))) return;` and render `{dialog}`.
 */
const noop = () => () => {};
const FOCUSABLE = 'button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

export type ConfirmTone = "default" | "danger";

export type ConfirmOptions = {
  title: React.ReactNode;
  message?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  pending,
  onConfirm,
  onCancel,
}: ConfirmOptions & {
  open: boolean;
  /** True while the action runs: both buttons wait and Escape is ignored. */
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const mounted = React.useSyncExternalStore(noop, () => true, () => false);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const confirmRef = React.useRef<HTMLButtonElement>(null);
  const titleId = React.useId();
  const textId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    (tone === "danger" ? cancelRef : confirmRef).current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      before?.focus?.();
    };
  }, [open, tone]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !pending) onCancel();
      if (e.key === "Tab" && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        const at = document.activeElement;
        if (e.shiftKey && (at === first || !panelRef.current.contains(at))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (at === last || !panelRef.current.contains(at))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pending, onCancel]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      data-testid="confirm-backdrop"
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      onClick={() => !pending && onCancel()}
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={message ? textId : undefined}
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-2xl border border-bf-line bg-bf-surface p-5 text-bf-copy shadow-2xl sm:max-w-sm sm:rounded-2xl"
      >
        <h2 id={titleId} className="text-[15px] font-semibold leading-snug text-bf-ink">
          {title}
        </h2>
        {message && (
          <p id={textId} className={cn("mt-1.5 text-[13px] leading-relaxed text-bf-muted")}>
            {message}
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button ref={cancelRef} variant="secondary" disabled={pending} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button ref={confirmRef} variant={tone === "danger" ? "danger" : "primary"} pending={pending} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** The promise form: `confirm(options)` resolves true or false, like `window.confirm`. Render `dialog` once. */
export function useConfirm() {
  const [state, setState] = React.useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const confirm = React.useCallback(
    (options: ConfirmOptions) => new Promise<boolean>((resolve) => setState({ ...options, resolve })),
    [],
  );
  const settle = (value: boolean) => {
    state?.resolve(value);
    setState(null);
  };
  const dialog = state ? (
    <ConfirmDialog open {...state} onConfirm={() => settle(true)} onCancel={() => settle(false)} />
  ) : null;
  return { confirm, dialog };
}
