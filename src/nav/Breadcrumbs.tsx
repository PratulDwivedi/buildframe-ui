import * as React from "react";
import Link from 'next/link';
import { breadcrumbJsonLd, jsonLdText } from '../tenant-site/json-ld';

export type Crumb = { name: string; path: string };

/** Where a public page sits, above its title, and the schema.org BreadcrumbList of the same trail. The last crumb is the page itself. `base` is "https://<the main address>". */
export function Breadcrumbs({ trail, base }: { trail: Crumb[]; base: string }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-3 text-sm pointer-coarse:mb-1 text-bf-muted">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          {trail.map((c, i) => (
            <li key={c.path} className="flex min-w-0 items-center gap-x-1.5">
              {i > 0 ? <span aria-hidden="true">/</span> : null}
              {i < trail.length - 1 ? (
                <Link href={c.path} className="bf-tap hover:underline">{c.name}</Link>
              ) : (
                <span aria-current="page" className="truncate text-bf-ink">{c.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(breadcrumbJsonLd(trail, base)) }} />
    </>
  );
}
