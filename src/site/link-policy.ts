import { cleanFooter, cleanLinks, footerErrors, hrefError, LINK_LIMITS, menuErrors, type FooterValue, type NavLink } from "./links";

// One link policy per product, created once and used everywhere (the editors, the server actions, the draw-time clean), so a link that
// the form accepted can never be silently dropped when the page is drawn, and the reverse. The default is the long-standing rule: no
// phone link and no WhatsApp address. `businessContact: true` is for a product whose business number is public by design (a taxi
// operator): it allows `tel:` and `https://wa.me/<number>` links in the exact grammar of ./links. It is a constant of the product's
// code, never read from tenant data. The accept and refuse vectors for both live in ./link-vectors.json and are read by the tests
// here and by any product's own database tests.

// WHAT A PRODUCT MUST STILL DO (this file checks addresses; it does not render or store them):
//  1. HTML-escape `href` wherever it is written into markup, as for any stored text. A valid address contains no quote or angle bracket, but
//     the checks are not the escaping.
//  2. Never decode `?text=` and never put it into a page as text or markup; it is only passed through inside the wa.me address.
//  3. Use the SAME policy object in the editor, the save action and the page. A mix (editor allows, page default) drops the link silently.
//  4. Keep the product's database check in step: its SQL must accept and refuse exactly what ./link-vectors.json lists (read it in the SQL
//     test; skip the keys that start with "_"). The SQL wall is a second wall, not a different grammar. Digits are ASCII 0-9 only, `tel:` is
//     lowercase, a wa.me address has no port, userinfo, fragment or extra parameter, `text` is at most WA_TEXT_MAX characters of unreserved or
//     %XX characters.
//  5. A business number is the operator's personal data when they are a sole proprietor: show it only after an explicit opt-in with a switch to
//     remove it, never by default, never in logs (the shared tenant-site kit plan, D5).
//  6. Take the telephone in structured data (JSON-LD) from the same validated field as the link, never from a second free text.
//  7. An anchor that leaves the site uses `linkProps`.

export type LinkPolicyOptions = { businessContact?: boolean };

export type LinkPolicy = {
  readonly businessContact: boolean;
  hrefError(href: unknown): string | null;
  menuErrors(links: NavLink[]): Record<string, string>;
  footerErrors(f: FooterValue): Record<string, string>;
  cleanLinks(raw: unknown, max?: number): NavLink[];
  cleanFooter(raw: unknown): FooterValue;
};

export function linkPolicy(options: LinkPolicyOptions = {}): LinkPolicy {
  const bc = options.businessContact === true;
  return Object.freeze({
    businessContact: bc,
    hrefError: (href: unknown) => hrefError(href, bc),
    menuErrors: (links: NavLink[]) => menuErrors(links, bc),
    footerErrors: (f: FooterValue) => footerErrors(f, bc),
    cleanLinks: (raw: unknown, max: number = LINK_LIMITS.groupLinks) => cleanLinks(raw, max, bc),
    cleanFooter: (raw: unknown) => cleanFooter(raw, bc),
  });
}

/** The policy every product has today: no phone link, no WhatsApp address. */
export const DEFAULT_LINK_POLICY: LinkPolicy = linkPolicy();

/** Attributes for an anchor to this address: an https address that leaves the site opens in a new tab safely. Anything else needs none. */
export function linkProps(href: string): { target?: "_blank"; rel?: string } {
  return href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
