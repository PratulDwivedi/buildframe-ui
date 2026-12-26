"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { PageHelp } from "../help/PageHelp";

/**
 * The page title and the page's action buttons live in the shell's topbar, so they stay in view while the page
 * scrolls and the heading is written in one place. A page declares them; the topbar draws them.
 * Ported from buildframe_ecomm components/admin/admin-header-context.tsx.
 */
export type PageHeaderValue = { title: string; subtitle?: string };

type Store = {
  header: PageHeaderValue | null;
  setHeader: (h: PageHeaderValue) => void;
  slot: HTMLElement | null;
  setSlot: (el: HTMLElement | null) => void;
  bar: HTMLElement | null;
  setBar: (el: HTMLElement | null) => void;
};

const Ctx = React.createContext<Store | null>(null);

export function PageHeaderProvider({ children }: { children: React.ReactNode }) {
  const [header, setHeader] = React.useState<PageHeaderValue | null>(null);
  const [slot, setSlot] = React.useState<HTMLElement | null>(null);
  const [bar, setBar] = React.useState<HTMLElement | null>(null);
  const value = React.useMemo(() => ({ header, setHeader, slot, setSlot, bar, setBar }), [header, slot, bar]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The current page's title, for the topbar. Null outside a provider. */
export function usePageHeader() {
  return React.useContext(Ctx)?.header ?? null;
}

/** The topbar attaches this to the empty box at the right end of its row. */
export function usePageActionsSlot() {
  const ctx = React.useContext(Ctx);
  return ctx?.setSlot ?? (() => {});
}

/** The shell attaches this to the empty box under the page, where `BottomActions` draws its phone bar. */
export function useBottomBarSlot() {
  const ctx = React.useContext(Ctx);
  return ctx?.setBar ?? (() => {});
}

/** True inside a PageHeaderProvider, so a component can draw its buttons inline when there is no topbar. */
export function useHasPageHeader() {
  return React.useContext(Ctx) !== null;
}

/**
 * Declares the page's title and subtitle. With `help`, adds the "?" at the right end of the header that opens a
 * panel explaining the page (build it from HelpSection and HelpSteps); otherwise renders nothing.
 */
export function PageHeader({ title, subtitle, help }: PageHeaderValue & { help?: React.ReactNode }) {
  const ctx = React.useContext(Ctx);
  const setHeader = ctx?.setHeader;
  React.useEffect(() => {
    setHeader?.({ title, subtitle });
  }, [title, subtitle, setHeader]);
  if (!help) return null;
  return (
    <PageActions>
      <PageHelp title={title}>{help}</PageHelp>
    </PageActions>
  );
}

/**
 * Puts the page's action buttons in the topbar, right-most. The children stay part of the calling screen (its
 * state and handlers); only where they are drawn changes. Outside a provider they render in place.
 */
export function PageActions({ children }: { children: React.ReactNode }) {
  const ctx = React.useContext(Ctx);
  if (!ctx) return <div className="flex items-center gap-1.5">{children}</div>;
  return ctx.slot ? createPortal(children, ctx.slot) : null;
}

/**
 * A form's Cancel and Save. From `sm` up they are drawn where they stand, normally the page header; on a phone they move to a bar that
 * stays at the bottom of the screen, so the header keeps the page's title. Use it inside `PageActions`, with the buttons as direct
 * children and the main one last (it is drawn wider):
 *
 *   <PageActions><BottomActions><ButtonLink href="/x">Cancel</ButtonLink><Button type="submit" form="x">Save</Button></BottomActions></PageActions>
 *
 * The buttons are in the page twice and only one set shows, so give them no `id`, and tie Save to its form with `form=`.
 */
export function BottomActions({ children }: { children: React.ReactNode }) {
  const ctx = React.useContext(Ctx);
  const bar = (
    <div
      data-bf-bottom-bar
      className={
        "flex gap-2 border-t border-bf-line bg-bf-surface px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(0_0_0/0.06)] sm:hidden print:hidden " +
        "[&>*]:inline-flex [&>*]:h-12 [&>*]:min-w-0 [&>*]:flex-1 [&>*]:items-center [&>*]:justify-center [&>*]:text-[15px] [&>:last-child:not(:first-child)]:flex-[2]"
      }
    >
      {children}
    </div>
  );
  return (
    <>
      <span className="contents max-sm:hidden">{children}</span>
      {ctx ? ctx.bar && createPortal(bar, ctx.bar) : bar}
    </>
  );
}
