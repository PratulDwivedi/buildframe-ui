import "server-only";

/**
 * May this host serve the files of this tenant folder? The platform decides (bf_fn_file_allowed, service role only): the host's
 * own tenant, or 0 for shared files. The app learns a yes or a no, never its own tenant id. Answers are kept for a minute
 * (a refusal too, per product, host and folder). A failed call THROWS and is never remembered: the route turns it into a 503,
 * never into a refusal that a CDN could keep.
 */
const TTL_MS = 60_000;
const cache = new Map<string, { at: number; value: boolean }>();

export const clearAllowedCache = () => cache.clear();

export async function fileAllowed(product: string, host: string, tenantId: number): Promise<boolean> {
  const key = `${product}|${host}|${tenantId}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY");
  const res = await fetch(`${url}/rest/v1/rpc/bf_fn_file_allowed`, {
    method: "POST",
    headers: { apikey: secret, "Content-Type": "application/json" },
    body: JSON.stringify({ p_product_code: product, p_host: host, p_tenant_id: tenantId }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`bf_fn_file_allowed: HTTP ${res.status}`);
  const env = (await res.json()) as { is_success?: boolean };
  const value = env.is_success === true;
  if (cache.size > 2000) cache.clear();
  cache.set(key, { at: Date.now(), value });
  return value;
}
