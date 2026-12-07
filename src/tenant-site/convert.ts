import { makeFileUrls, type FileUrls } from "../files/address";

/**
 * Every public read of a tenant site passes through here, so a stored storage address never reaches a page, a card,
 * structured data or the sitemap: it leaves as /files/<tenant id>/<product>/<file> on the visitor's own host. The database
 * keeps the full address; a console reading through its own session is not touched, so a form posts back what is stored.
 */

/** A copy of the value with every storage address (also inside stored page text) as a /files path. Anything else is kept as it is. */
export function withOwnFileAddresses<T>(value: T, f: FileUrls): T {
  return walk(value, f) as T;
}

/** The same for one product; the address maker is built on first use, from NEXT_PUBLIC_SUPABASE_URL. */
export function createOwnFileAddresses(productCode: string): <T>(value: T) => T {
  let urls: FileUrls | null = null;
  return <T,>(value: T) => withOwnFileAddresses(value, (urls ??= makeFileUrls({ supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", product: productCode })));
}

function walk(v: unknown, f: FileUrls): unknown {
  if (typeof v === "string") {
    if (!v.includes("bf-public")) return v;
    const direct = f.fileUrl(v);
    return direct !== v || !v.includes("<") ? direct : f.fileHtml(v);
  }
  if (Array.isArray(v)) return v.map((x) => walk(x, f));
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) out[k] = walk(x, f);
    return out;
  }
  return v;
}
