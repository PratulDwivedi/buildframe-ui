"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type SiteTab = {
  label: string;
  /** What a screen reader says when the label alone is not enough: "Cart, 2 items". It must contain the label. */
  name?: string;
  /** Where it goes. Without one it is a button and `onClick` does the work, for example to open a panel. */
  href?: string;
  icon: React.ReactNode;
  /** The one thing a visitor comes to do, as a raised round button in the middle. One to a bar. */
  raised?: boolean;
  /** Shown on the icon when above 0, for example the number of saved things. */
  count?: number;
  /** Other addresses that also mark this item, with everything under them: ["/buy", "/rent"]. */
  match?: string[];
  /** Marks the item, or not, whatever the address says: a panel that is open, a part of the page in view. */
  active?: boolean;
  /** A tel: link, an outside address or a route that redirects: a plain link, never fetched ahead. */
  plain?: boolean;
  newTab?: boolean;
  onClick?: (e: React.MouseEvent) => void;
};

const item = "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold [&_svg]:size-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bf-brand-strong";
const under = (path: string, href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));

/**
 * A public site's bar at the bottom of a phone, under 640px: three to five things within reach of a thumb. Give the page's end room for it (4.5rem and
 * the safe area), and leave it out where the page has a bar of its own.
 * A console passes the same items to `AppShell` as `phoneTabs`, which places the bar and makes the room itself (`fixed={false}`).
 */
export function SiteTabBar({ items, label = "Quick links", fixed = true }: { items: SiteTab[]; label?: string; fixed?: boolean }) {
  const path = usePathname() ?? "";
  return (
    <nav aria-label={label} className={`${fixed ? "fixed inset-x-0 bottom-0 z-40 " : ""}border-t border-bf-line bg-bf-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(0_0_0/0.08)] sm:hidden print:hidden`}>
      <ul className="mx-auto flex max-w-md items-stretch">
        {items.map((t) => {
          const on = t.active ?? [...(t.href ? [t.href] : []), ...(t.match ?? [])].some((h) => under(path, h));
          const props = { className: `${item} ${on || t.raised ? "text-bf-brand-strong" : "text-bf-muted"}`, "aria-label": t.name, onClick: t.onClick };
          const current = on ? ("page" as const) : undefined;
          const inside = (
            <>
              <span className={t.raised ? "relative -mt-5 grid size-12 place-items-center rounded-full bg-bf-brand text-bf-on-brand shadow-lg ring-4 ring-bf-surface [&_svg]:size-6" : "relative"}>
                {t.icon}
                {t.count ? <span aria-hidden={t.name ? true : undefined} className={`absolute grid place-items-center rounded-full px-1 leading-none ${t.raised ? "-right-1 -top-1 h-5 min-w-5 bg-bf-ink text-[11px] text-bf-surface" : "-right-2.5 -top-1.5 h-4 min-w-4 bg-bf-brand text-[10px] text-bf-on-brand"}`}>{t.count > 99 ? "99+" : t.count}</span> : null}
              </span>
              {t.label}
            </>
          );
          return (
            <li key={t.label} className="flex flex-1">
              {t.href === undefined ? (
                <button type="button" aria-haspopup="dialog" {...props}>{inside}</button>
              ) : t.plain ? (
                <a aria-current={current} href={t.href} rel="nofollow noopener noreferrer" target={t.newTab ? "_blank" : undefined} {...props}>{inside}</a>
              ) : (
                <Link aria-current={current} href={t.href} {...props}>{inside}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
