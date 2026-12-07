import { DEFAULT_LINK_POLICY, type LinkPolicy } from "./link-policy";

// A tenant's own page text, checked again before it is drawn (test/page-html.test.ts). The database check at save time is the
// one that counts; this is the second wall, for a row changed by hand. Moved from Real Estate so a second product does not
// copy a security check.

/** A picture as the tenant-site files route addresses it (see tenant-site/convert): no dot segments. */
const OWN_FILE = /^\/files\/\d+\/[a-z]+\/[A-Za-z0-9][A-Za-z0-9_-]*(\.[A-Za-z0-9_-]+)+$/;

// One tag exactly as a browser serialises it: a known name, then name="value" pairs with no "<" inside a value. Only HTML's own five spaces separate
// them ([ \t\n\f\r]): never "\s", which also matches characters a browser reads as part of a name or value (review 2026-11-26, F1).
const TAG = /<(\/?)(p|br|hr|h[1-6]|ul|ol|li|blockquote|strong|b|em|i|u|s|del|small|sub|sup|code|pre|span|div|mark|a|img|table|colgroup|col|thead|tbody|tr|th|td|figure|figcaption)((?:[ \t\n\f\r]+[a-z][a-z-]*="[^"<]*")*)[ \t\n\f\r]*\/?>/g;
const ATTR = /[ \t\n\f\r]+([a-z][a-z-]*)="([^"<]*)"/g;
/** The only character references a browser writes back; any other "&" in a stored page was typed by hand. */
const REFERENCE = /&(amp|lt|gt|nbsp|quot);/g;
/** Control characters and look-alike spaces, none of which belongs in an address. */
const ODD = /[\u0000-\u0020\u007f-\u00a0\u1680\u180e\u2000-\u200f\u2028-\u202f\u205f-\u2064\u3000\ufeff]/;
/** Control characters other than tab, newline, form feed and return: nothing the editor writes holds one. */
const CONTROL = /[\u0000-\u0008\u000b\u000e-\u001f\u007f-\u009f]/;
const COLOUR = /^(#[0-9a-fA-F]{3,8}|(rgb|hsl)a?\([0-9a-z .,%/]+\)|[a-zA-Z]+)$/;

function styleOk(value: string): boolean {
  return value.split(';').every((part) => {
    if (!part.trim()) return true;
    const at = part.indexOf(':');
    if (at < 0) return false;
    const prop = part.slice(0, at).trim().toLowerCase();
    const v = part.slice(at + 1).trim();
    if (prop === 'text-align') return /^(left|right|center|justify)$/i.test(v);
    if (prop === 'color' || prop === 'background-color') return COLOUR.test(v);
    if (prop === 'font-size') return /^\d+(\.\d+)?(px|em|rem|%)$/i.test(v);
    return (prop === 'width' || prop === 'min-width') && /^\d+(\.\d+)?(px|%)$/i.test(v);
  });
}

function hrefOk(value: string, links: LinkPolicy): boolean {
  if (value.replaceAll('&amp;', '').includes('&')) return false;
  if (/^#[A-Za-z0-9_-]*$/.test(value)) return true;
  if (ODD.test(value) || /['\\]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  // A product whose business number is public by design: the exact phone and WhatsApp grammar of ./links.
  if (links.businessContact && (value.startsWith('tel:') || value.startsWith('https://wa.me/'))) return links.hrefError(value.replaceAll('&amp;', '&')) === null;
  if (value.startsWith('mailto:')) return /^mailto:[^@,;?&]+@[^@,;?&]+\.[^@,;?&]+$/.test(value);
  const host = /^https:\/\/([^/?#:@]+)(:\d+)?([/?#]|$)/.exec(value)?.[1]?.toLowerCase();
  return !!host && /^[a-z0-9.-]+$/.test(host) && !host.endsWith('.') && !/(^|\.)(wa\.me|whatsapp\.com)$/.test(host);
}

function attrOk(tag: string, name: string, value: string, links: LinkPolicy): boolean {
  if (name === 'style') return styleOk(value);
  if (name === 'data-type') return /^(taskList|taskItem)$/.test(value);
  if (name === 'data-checked') return /^(true|false)$/.test(value);
  if (name === 'data-align') return /^(left|center|right)$/.test(value);
  if (tag === 'a') return name === 'href' ? hrefOk(value, links) : name === 'title' || name === 'rel' || (name === 'target' && /^_(blank|self)$/.test(value));
  if (tag === 'img') return name === 'src' ? OWN_FILE.test(value) || (/^https:\/\/[^"<>&]+$/.test(value) && !ODD.test(value)) : name === 'alt' || name === 'title' || ((name === 'width' || name === 'height') && /^\d{1,4}%?$/.test(value));
  if (tag === 'th' || tag === 'td') return (name === 'colspan' || name === 'rowspan') && /^\d{1,3}$/.test(value);
  if (tag === 'ol') return (name === 'start' && /^-?\d{1,6}$/.test(value)) || (name === 'type' && /^[1aAiI]$/.test(value));
  return tag === 'mark' && name === 'data-color' && COLOUR.test(value);
}

/** Tags with no closing tag. */
const VOID = new Set(['br', 'hr', 'img', 'col']);

/** The stored html if every tag and setting in it is allowed and the tags pair up, else nothing: the second wall behind the database's check, for a row changed by hand. */
export function drawablePageHtml(html: string, links: LinkPolicy = DEFAULT_LINK_POLICY): string {
  if (CONTROL.test(html) || html.replace(REFERENCE, '').includes('&') || html.replace(TAG, '').includes('<')) return '';
  const open: string[] = [];
  for (const [, closing, tag, attrs] of html.matchAll(TAG)) {
    // every closing tag closes the tag opened last, so the text can neither end the page around it nor swallow it
    if (VOID.has(tag!)) {
      if (closing) return '';
    } else if (!closing) open.push(tag!);
    else if (open.pop() !== tag) return '';
    if (closing && attrs!.replace(/[ \t\n\f\r]/g, '')) return '';
    for (const [, name, value] of attrs!.matchAll(ATTR)) if (!attrOk(tag!, name!, value!, links)) return '';
  }
  return open.length === 0 ? html : '';
}
