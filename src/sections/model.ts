// The sections of a tenant's page: an ordered list of { type, fields }. Pure (no React, no browser), so a server action,
// a public page and the editor run the same reading and the same checks. A product's own types ("reviews", "vehicles")
// are named by the product; the package only keeps their plain values. The database check at save time is the one that
// counts; reading here is the second wall, for a row changed by hand.

import { DEFAULT_LINK_POLICY, type LinkPolicy } from "../site/link-policy";

export type Section = {
  id: string;
  type: string;
  hidden?: boolean;
  /** Lets a link jump here: "/#prices". */
  anchor?: string;
  heading?: string;
  intro?: string;
  fields: Record<string, unknown>;
};

export type SectionLink = { label: string; href: string };
export type SectionPicture = { url: string; alt: string };
export type CardItem = { icon?: string; picture?: SectionPicture; title?: string; text?: string; link?: SectionLink };
export type HighlightItem = { icon?: string; title?: string; text?: string };
export type StatItem = { value?: string; prefix?: string; suffix?: string; label?: string };
export type PriceItem = { name?: string; price?: number; unit?: string; points?: string[]; link?: SectionLink };

export const BUILTIN_TYPES = ["cards", "highlights", "stats", "price_cards", "cta", "text"] as const;
export const SECTION_ICONS = ["star", "shield", "clock", "car", "map-pin", "phone", "wallet", "users", "thumbs-up", "calendar", "luggage", "route"] as const;

export const SECTION_LIMITS = {
  sections: 20,
  heading: 80,
  intro: 200,
  anchor: 60,
  cards: 12,
  highlights: 6,
  stats: 6,
  price_cards: 6,
  points: 6,
  title: 80,
  itemText: 300,
  short: 40,
  point: 80,
  text: 2000,
  url: 600,
  price: 10_000_000,
} as const;

const NO_MARKUP = /[<>]/;
const ANCHOR = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ID = /^[a-z0-9-]{1,40}$/;
const PICTURE = /^(https:\/\/|\/(?![/\\]))[^\s<>"'\\]+$/;

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const words = (v: unknown, max: number): string | undefined => {
  if (typeof v !== "string" || NO_MARKUP.test(v)) return undefined;
  return v.trim().slice(0, max) || undefined;
};
/** The object without its empty values. */
const compact = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

const readLink = (v: unknown, links: LinkPolicy): SectionLink | undefined => {
  const label = words(obj(v).label, SECTION_LIMITS.short);
  const href = obj(v).href;
  return label && typeof href === "string" && links.hrefError(href) === null ? { label, href } : undefined;
};
const readPicture = (v: unknown): SectionPicture | undefined => {
  const url = obj(v).url;
  if (typeof url !== "string" || url.length > SECTION_LIMITS.url || !PICTURE.test(url)) return undefined;
  return { url, alt: words(obj(v).alt, SECTION_LIMITS.title) ?? "" };
};
const readItems = <T extends object>(raw: unknown, max: number, one: (o: Record<string, unknown>) => T, keep: (t: T) => boolean): T[] =>
  arr(raw)
    .map((v) => compact(one(obj(v))))
    .filter(keep)
    .slice(0, max);

function readFields(type: string, f: Record<string, unknown>, links: LinkPolicy): Record<string, unknown> {
  const L = SECTION_LIMITS;
  switch (type) {
    case "cards":
      return {
        columns: f.columns === 2 || f.columns === 4 ? f.columns : 3,
        items: readItems<CardItem>(
          f.items,
          L.cards,
          (o) => ({
            icon: (SECTION_ICONS as readonly unknown[]).includes(o.icon) ? (o.icon as string) : undefined,
            picture: readPicture(o.picture),
            title: words(o.title, L.title),
            text: words(o.text, L.itemText),
            link: readLink(o.link, links),
          }),
          (i) => !!(i.title || i.text),
        ),
      };
    case "highlights":
      return {
        items: readItems<HighlightItem>(
          f.items,
          L.highlights,
          (o) => ({ icon: (SECTION_ICONS as readonly unknown[]).includes(o.icon) ? (o.icon as string) : undefined, title: words(o.title, L.title), text: words(o.text, L.itemText) }),
          (i) => !!(i.title || i.text),
        ),
      };
    case "stats":
      return {
        items: readItems<StatItem>(
          f.items,
          L.stats,
          (o) => ({ value: words(o.value, 12), prefix: words(o.prefix, 6), suffix: words(o.suffix, 6), label: words(o.label, L.short) }),
          (i) => !!(i.value && i.label),
        ),
      };
    case "price_cards":
      return {
        items: readItems<PriceItem>(
          f.items,
          L.price_cards,
          (o) => {
            const points = arr(o.points).map((p) => words(p, L.point)).filter((p): p is string => !!p).slice(0, L.points);
            return {
              name: words(o.name, L.title),
              price: typeof o.price === "number" && o.price >= 0 && o.price <= L.price ? o.price : undefined,
              unit: words(o.unit, L.short),
              points: points.length ? points : undefined,
              link: readLink(o.link, links),
            };
          },
          (i) => !!i.name,
        ),
      };
    case "cta":
      return compact({ title: words(f.title, L.title), text: words(f.text, L.itemText), button: readLink(f.button, links) });
    case "text":
      return compact({ text: words(f.text, L.text) });
    default:
      // A product's own type: plain values only.
      return Object.fromEntries(
        Object.entries(f).filter(([, v]) => typeof v === "number" || typeof v === "boolean" || (typeof v === "string" && v.length <= L.itemText && !NO_MARKUP.test(v))),
      );
  }
}

export type ReadOptions = {
  links?: LinkPolicy;
  /** The product's own section types. */
  types?: readonly string[];
};

/** Reads a stored list defensively. Null when nothing was ever saved (the product draws its standard page), [] when the list is empty. */
export function readSections(raw: unknown, { links = DEFAULT_LINK_POLICY, types = [] }: ReadOptions = {}): Section[] | null {
  if (!Array.isArray(raw)) return null;
  const known = new Set<string>([...BUILTIN_TYPES, ...types]);
  const ids = new Set<string>();
  const out: Section[] = [];
  for (const item of raw) {
    const o = obj(item);
    const type = typeof o.type === "string" ? o.type : "";
    if (!known.has(type)) continue;
    let id = typeof o.id === "string" && ID.test(o.id) ? o.id : `s-${out.length}`;
    // A counter, so a long id that repeats still ends up different.
    const base = id.slice(0, 36);
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
    ids.add(id);
    const anchor = typeof o.anchor === "string" && o.anchor.length <= SECTION_LIMITS.anchor && ANCHOR.test(o.anchor) ? o.anchor : undefined;
    out.push(
      compact({
        id,
        type,
        hidden: o.hidden === true ? true : undefined,
        anchor,
        heading: words(o.heading, SECTION_LIMITS.heading),
        intro: words(o.intro, SECTION_LIMITS.intro),
        fields: readFields(type, obj(o.fields), links),
      }),
    );
    if (out.length >= SECTION_LIMITS.sections) break;
  }
  return out;
}

export function newSection(type: string, fields: Record<string, unknown>): Section {
  return { id: `s-${Math.random().toString(36).slice(2, 10).padEnd(8, "0")}`, type, fields };
}

/**
 * What is wrong in one section, by field: "heading", "items", "items:0:title", "items:0:link:href", "button:label". Empty when it
 * may be kept. A product's own type is checked by the product.
 */
export function sectionErrors(section: Section, links: LinkPolicy = DEFAULT_LINK_POLICY): Record<string, string> {
  const e: Record<string, string> = {};
  const L = SECTION_LIMITS;
  const f = section.fields;
  const text = (key: string, v: unknown, max: number, needed?: string) => {
    const s = typeof v === "string" ? v.trim() : "";
    if (!s) {
      if (needed) e[key] = needed;
    } else if (s.length > max || NO_MARKUP.test(s)) e[key] = `Up to ${max} characters, without angle brackets`;
  };
  const link = (key: string, v: unknown) => {
    const label = String(obj(v).label ?? "").trim();
    const href = String(obj(v).href ?? "").trim();
    if (!label && !href) return;
    if (!label) e[`${key}:label`] = "Add the words to show";
    else text(`${key}:label`, label, L.short);
    const bad = links.hrefError(href);
    if (bad) e[`${key}:href`] = bad;
  };
  const items = (max: number, each: (o: Record<string, unknown>, key: string) => void) => {
    const list = arr(f.items);
    if (list.length === 0) e.items = "Add at least one";
    else if (list.length > max) e.items = `At most ${max}`;
    list.forEach((v, i) => each(obj(v), `items:${i}`));
  };

  text("heading", section.heading, L.heading);
  text("intro", section.intro, L.intro);
  if (section.anchor && (section.anchor.length > L.anchor || !ANCHOR.test(section.anchor))) e.anchor = "Small letters, numbers and hyphens only";

  switch (section.type) {
    case "cards":
      items(L.cards, (o, k) => {
        text(`${k}:title`, o.title, L.title, "Give it a title");
        text(`${k}:text`, o.text, L.itemText);
        link(`${k}:link`, o.link);
      });
      break;
    case "highlights":
      items(L.highlights, (o, k) => {
        text(`${k}:title`, o.title, L.title, "Give it a title");
        text(`${k}:text`, o.text, L.itemText);
      });
      break;
    case "stats":
      items(L.stats, (o, k) => {
        text(`${k}:value`, o.value, 12, "Add the number");
        text(`${k}:label`, o.label, L.short, "Say what it counts");
        text(`${k}:prefix`, o.prefix, 6);
        text(`${k}:suffix`, o.suffix, 6);
      });
      break;
    case "price_cards":
      items(L.price_cards, (o, k) => {
        text(`${k}:name`, o.name, L.title, "Give it a name");
        text(`${k}:unit`, o.unit, L.short);
        if (o.price !== undefined && !(typeof o.price === "number" && o.price >= 0 && o.price <= L.price)) e[`${k}:price`] = "A number of 0 or more";
        const points = arr(o.points);
        if (points.length > L.points || points.some((p) => typeof p !== "string" || p.trim().length > L.point || NO_MARKUP.test(p))) {
          e[`${k}:points`] = `Up to ${L.points} points of ${L.point} characters, without angle brackets`;
        }
        link(`${k}:link`, o.link);
      });
      break;
    case "cta":
      text("title", f.title, L.title, "Give it a title");
      text("text", f.text, L.itemText);
      link("button", f.button);
      break;
    case "text": {
      const s = typeof f.text === "string" ? f.text.trim() : "";
      if (!s || s.length > L.text || NO_MARKUP.test(s)) e.text = `Write something, up to ${L.text} characters, without angle brackets`;
      break;
    }
  }
  return e;
}
