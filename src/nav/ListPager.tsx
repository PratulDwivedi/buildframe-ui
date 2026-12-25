import * as React from "react";
import Link from "next/link";

const link = "bf-tap rounded-lg border border-bf-line-strong bg-bf-surface px-4 py-2 text-sm font-semibold hover:bg-bf-surface-alt";

/**
 * Previous and next links under a public list, nothing for a single page. Plain links, so a search engine follows them and they work without
 * script. `href(page)` builds each address; page 1 should be the list's plain address. Works in server components.
 */
export function ListPager({ page, pages, href, label = "Pages", previous = "Previous", next = "Next" }: { page: number; pages: number; href: (page: number) => string; label?: string; previous?: string; next?: string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label={label} className="mt-8 flex items-center justify-between gap-3">
      {page > 1 ? <Link href={href(page - 1)} rel="prev" className={link}>{previous}</Link> : <span />}
      <span className="text-sm text-bf-muted">Page {page} of {pages}</span>
      {page < pages ? <Link href={href(page + 1)} rel="next" className={link}>{next}</Link> : <span />}
    </nav>
  );
}
