"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type SiteTab = {
  label: string;
  href: string;
  icon: React.ReactNode;
  /** The one thing a visitor comes to do, as a raised round button in the middle. One to a bar. */
  raised?: boolean;
  /** Shown on the icon when above 0, for example the number of saved things. */
  count?: number;
  /** Other addresses that also mark this item, with everything under them: ["/buy", "/rent"]. */
  match?: string[];
  /** A tel: link, an outside address or a route that redirects: a plain link, never fetched ahead. */
  plain?: boolean;
  newTab?: boolean;
  onClick?: () => void;
};

const item = "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold [&_svg]:size-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bf-brand-strong";
const under = (path: string, href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));

/**
 * A public site's bar at the bottom of a phone, under 640px: three to five things within reach of a thumb. Give the page's end room for it (4.5rem and
 * the safe area), and leave it out where the page has a bar of its own.
 */
export function SiteTabBar({ items, label = "Quick links" }: { items: SiteTab[]; label?: string }) {
  const path = usePathname() ?? "";
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-40 border-t border-bf-line bg-bf-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(0_0_0/0.08)] sm:hidden print:hidden">
      <ul className="mx-auto flex max-w-md items-stretch">
        {items.map((t) => {
          const on = [t.href, ...(t.match ?? [])].some((h) => under(path, h));
          const props = { className: `${item} ${on || t.raised ? "text-bf-brand-strong" : "text-bf-muted"}`, "aria-current": on ? ("page" as const) : undefined, onClick: t.onClick };
          const inside = (
            <>
              <span className={t.raised ? "-mt-5 grid size-12 place-items-center rounded-full bg-bf-brand text-bf-on-brand shadow-lg ring-4 ring-bf-surface [&_svg]:size-6" : "relative"}>
                {t.icon}
                {t.count ? <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-bf-brand px-1 text-[10px] leading-none text-bf-on-brand">{t.count > 99 ? "99+" : t.count}</span> : null}
              </span>
              {t.label}
            </>
          );
          return (
            <li key={t.label} className="flex flex-1">
              {t.plain ? (
                <a href={t.href} rel="nofollow noopener noreferrer" target={t.newTab ? "_blank" : undefined} {...props}>{inside}</a>
              ) : (
                <Link href={t.href} {...props}>{inside}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
