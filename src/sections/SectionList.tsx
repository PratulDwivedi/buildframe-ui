import * as React from "react";
import Link from "next/link";
import { cn } from "../lib/cn";
import { SitePicture } from "../files/SitePicture";
import { isAppPath } from "../lib/app-path";
import { linkProps } from "../site/link-policy";
import { SectionIcon } from "./icons";
import type { CardItem, HighlightItem, PriceItem, Section, SectionLink, StatItem } from "./model";

/**
 * Draws a list of sections in order, on the server: every word and number is in the page as sent. Give it what `readSections`
 * returned. Hidden sections and sections with nothing to show are left out. The product draws its own types through `custom`
 * (with `SectionHeading` for the same look) and sets the page width around this.
 */
export function SectionList({
  sections,
  custom = {},
  money = String,
  pictureSrc = (url: string) => url,
  className,
}: {
  sections: Section[];
  custom?: Record<string, (section: Section) => React.ReactNode>;
  money?: (amount: number) => string;
  /** Rewrites a stored picture address, e.g. to the site's own /files path. */
  pictureSrc?: (url: string) => string;
  className?: string;
}) {
  const drawn = sections
    .filter((s) => !s.hidden)
    .map((s) => ({ s, node: Object.hasOwn(custom, s.type) ? custom[s.type]!(s) : body(s, money, pictureSrc) }))
    .filter((d) => !!d.node);
  if (drawn.length === 0) return null;
  return (
    <div className={cn("space-y-10", className)}>
      {drawn.map(({ s, node }) => (
        <section key={s.id} id={s.anchor} className="scroll-mt-24">
          {node}
        </section>
      ))}
    </div>
  );
}

export function SectionHeading({ heading, intro, action }: { heading?: string; intro?: string; action?: React.ReactNode }) {
  if (!heading && !intro && !action) return null;
  return (
    <div className="mb-4">
      {heading || action ? (
        <div className="flex items-baseline justify-between gap-3">
          {heading ? <h2 className="min-w-0 text-xl font-semibold text-bf-ink [overflow-wrap:anywhere]">{heading}</h2> : <span />}
          {action}
        </div>
      ) : null}
      {intro ? <p className="mt-1 max-w-2xl text-sm text-bf-muted">{intro}</p> : null}
    </div>
  );
}

const card = "flex min-w-0 flex-col rounded-xl border border-bf-line bg-bf-surface p-5 [overflow-wrap:anywhere]";
const COLUMNS: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

/** A page of the site opens through the router; anything else is a plain link. */
function SectionAnchor({ link, className }: { link: SectionLink; className: string }) {
  return isAppPath(link.href) ? (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  ) : (
    <a href={link.href} {...linkProps(link.href)} className={className}>
      {link.label}
    </a>
  );
}

function TextLink({ link }: { link?: SectionLink }) {
  if (!link) return null;
  return <SectionAnchor link={link} className="mt-4 inline-block text-sm font-semibold text-bf-brand-strong hover:underline pointer-coarse:-mb-3 pointer-coarse:mt-1 pointer-coarse:py-3" />;
}

function body(s: Section, money: (n: number) => string, pictureSrc: (url: string) => string): React.ReactNode {
  const items = <T,>() => (Array.isArray(s.fields.items) ? (s.fields.items as T[]) : []);
  const head = <SectionHeading heading={s.heading} intro={s.intro} />;
  switch (s.type) {
    case "cards": {
      const list = items<CardItem>();
      if (!list.length) return null;
      return (
        <>
          {head}
          <ul className={cn("grid gap-4", COLUMNS[Number(s.fields.columns)] ?? COLUMNS[3])}>
            {list.map((i, k) => (
              <li key={k} className={card}>
                {i.picture ? (
                  <SitePicture src={pictureSrc(i.picture.url)} alt={i.picture.alt} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="mb-4 aspect-[16/10] w-full rounded-lg object-cover" />
                ) : (
                  <SectionIcon name={i.icon} />
                )}
                <h3 className="font-semibold text-bf-ink">{i.title}</h3>
                {i.text ? <p className="mt-2 whitespace-pre-line text-sm text-bf-copy">{i.text}</p> : null}
                <div className="mt-auto">
                  <TextLink link={i.link} />
                </div>
              </li>
            ))}
          </ul>
        </>
      );
    }
    case "highlights": {
      const list = items<HighlightItem>();
      if (!list.length) return null;
      return (
        <>
          {head}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((i, k) => (
              <li key={k} className="min-w-0 [overflow-wrap:anywhere]">
                <SectionIcon name={i.icon} />
                <h3 className="font-semibold text-bf-ink">{i.title}</h3>
                {i.text ? <p className="mt-1 text-sm text-bf-copy">{i.text}</p> : null}
              </li>
            ))}
          </ul>
        </>
      );
    }
    case "stats": {
      const list = items<StatItem>();
      if (!list.length) return null;
      return (
        <>
          {head}
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {list.map((i, k) => (
              <div key={k} className={cn(card, "flex-col-reverse items-center text-center")}>
                <dt className="mt-1 text-sm text-bf-muted">{i.label}</dt>
                <dd className="text-3xl font-semibold text-bf-ink">{`${i.prefix ?? ""}${i.value}${i.suffix ?? ""}`}</dd>
              </div>
            ))}
          </dl>
        </>
      );
    }
    case "price_cards": {
      const list = items<PriceItem>();
      if (!list.length) return null;
      return (
        <>
          {head}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((i, k) => (
              <li key={k} className={card}>
                <h3 className="font-semibold text-bf-ink">{i.name}</h3>
                {i.price !== undefined ? (
                  <p className="mt-2 text-sm text-bf-muted">
                    <span className="text-2xl font-semibold text-bf-ink">{money(i.price)}</span> {i.unit}
                  </p>
                ) : i.unit ? (
                  <p className="mt-2 text-sm text-bf-muted">{i.unit}</p>
                ) : null}
                {i.points?.length ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-bf-copy">
                    {i.points.map((p, n) => (
                      <li key={n}>{p}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-auto">
                  <TextLink link={i.link} />
                </div>
              </li>
            ))}
          </ul>
        </>
      );
    }
    case "cta": {
      const { title, text, button } = s.fields as { title?: string; text?: string; button?: SectionLink };
      if (!title) return null;
      return (
        <div className="rounded-2xl border border-bf-line bg-bf-brand-bg p-8 text-center [overflow-wrap:anywhere]">
          <h2 className="text-2xl font-semibold text-bf-ink">{title}</h2>
          {text ? <p className="mx-auto mt-2 max-w-xl text-sm text-bf-copy">{text}</p> : null}
          {button ? (
            <SectionAnchor link={button} className="mt-5 inline-flex h-10 items-center rounded-[0.625rem] bg-bf-brand px-5 text-sm font-semibold text-bf-on-brand hover:bg-bf-brand-hover pointer-coarse:h-11" />
          ) : null}
        </div>
      );
    }
    case "text": {
      const text = typeof s.fields.text === "string" ? s.fields.text : "";
      if (!text) return null;
      return (
        <>
          {head}
          <p className="max-w-3xl whitespace-pre-line text-bf-copy [overflow-wrap:anywhere]">{text}</p>
        </>
      );
    }
    default:
      return null;
  }
}
