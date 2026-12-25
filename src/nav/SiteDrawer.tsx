"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRightIcon, LinkIcon, MenuIcon, MoonIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { SlideOver } from "../overlay/SlideOver";
import { useThemeToggle } from "../theme/useThemeToggle";

export interface DrawerRow {
  label: string;
  href: string;
  /** Drawn at 20px. A chain link when not given. */
  icon?: React.ReactNode;
  /** A small number at the end of the row. */
  count?: number;
}

const ROW = "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-[15px] font-medium [&>svg]:size-5 [&>svg]:shrink-0";

function ThemeRow({ themeKey }: { themeKey: string }) {
  const { dark, toggle } = useThemeToggle(themeKey);
  return (
    <button type="button" role="switch" aria-checked={dark} onClick={toggle} className={cn(ROW, "text-bf-copy hover:bg-bf-neutral-bg [&>svg]:text-bf-muted")}>
      <MoonIcon aria-hidden />
      <span className="flex-1">Dark mode</span>
      <span aria-hidden className={cn("flex h-6 w-10 items-center rounded-full p-0.5 transition-colors", dark ? "justify-end bg-bf-brand" : "bg-bf-line-strong")}>
        <span className="size-5 rounded-full bg-white shadow-sm" />
      </span>
    </button>
  );
}

function Row({ row, path, close }: { row: DrawerRow; path: string; close: () => void }) {
  const own = row.href.startsWith("/");
  const here = own && (path === row.href || (row.href !== "/" && path.startsWith(`${row.href}/`)));
  const props = {
    href: row.href,
    onClick: close,
    "aria-current": path === row.href ? ("page" as const) : undefined,
    className: cn(ROW, here ? "bg-bf-brand-bg text-bf-brand-strong" : "text-bf-ink hover:bg-bf-neutral-bg [&>svg]:text-bf-muted"),
  };
  const inside = (
    <>
      {row.icon ?? <LinkIcon aria-hidden />}
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{row.label}</span>
      {row.count ? <span className="rounded-full bg-bf-brand px-2 text-xs font-semibold leading-5 text-bf-on-brand">{row.count}</span> : null}
      <ChevronRightIcon aria-hidden className="!size-4 text-bf-muted" />
    </>
  );
  // A path with a query or a fragment loads in full, so the page reads it.
  if (own && !/[?#]/.test(row.href)) return <Link {...props}>{inside}</Link>;
  return <a {...props} {...(row.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inside}</a>;
}

/**
 * A public site's phone menu: the button and the drawer it opens, from the side the button is on, as in an app. `groups` are drawn with a line
 * between them. With `themeKey` light or dark is a switch in it, so the header holds one button. `className` hides it on a wide screen.
 */
export function SiteDrawer({ title, groups, themeKey = null, footer, className }: {
  title: React.ReactNode;
  groups: DrawerRow[][];
  themeKey?: string | null;
  footer?: (close: () => void) => React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const path = usePathname() ?? "";
  const close = () => setOpen(false);
  const shown = groups.filter((g) => g.length > 0);
  return (
    <span className={className}>
      <button type="button" onClick={() => setOpen(true)} aria-label="Menu" aria-haspopup="dialog" aria-expanded={open} className="-mr-2 grid size-11 place-items-center rounded-lg text-bf-copy hover:bg-bf-neutral-bg">
        <MenuIcon className="size-6" aria-hidden />
      </button>
      <SlideOver open={open} onClose={close} width="drawer" title={title} footer={footer?.(close)}>
        <nav aria-label="Menu" className="divide-y divide-bf-line px-2">
          {shown.map((g, i) => (
            <ul key={i} className="py-2">
              {g.map((r) => <li key={`${r.label}${r.href}`}><Row row={r} path={path} close={close} /></li>)}
            </ul>
          ))}
          {themeKey ? <div className="py-2"><ThemeRow themeKey={themeKey} /></div> : null}
        </nav>
      </SlideOver>
    </span>
  );
}
