/**
 * Host to tenant through a database function, called with the SECRET key by the proxy only. The proxy then hands the tenant's
 * publishable key to pages in request headers it sets itself; no tenant id reaches the app.
 *
 * The function name, its parameters and the row mapper are arguments, so a product whose resolver differs can use the same
 * cache and fault rules. Answers are kept for a minute (best effort: a fresh instance starts empty), so a domain change does
 * not lag long. "Not found" (status 404) is an answer worth remembering and returns null; any other failure THROWS, and the
 * proxy turns a throw into a 503. This helper never calls a fault "not found".
 */
type Envelope<Row> = { is_success: boolean; status_code?: number; message?: string; data?: Row[] };

export type HostResolver<T> = { resolve(lookup: string): Promise<T | null>; clearCache(): void };

export function createHostResolver<Row, T>(o: { rpc: string; params(lookup: string): Record<string, unknown>; map(row: Row): T; ttlMs?: number }): HostResolver<T> {
  const ttl = o.ttlMs ?? 60_000;
  const cache = new Map<string, { at: number; value: T | null }>();
  return {
    clearCache: () => cache.clear(),
    async resolve(lookup) {
      const hit = cache.get(lookup);
      if (hit && Date.now() - hit.at < ttl) return hit.value;

      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const secret = process.env.SUPABASE_SECRET_KEY;
      if (!url || !secret) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY");

      const res = await fetch(`${url}/rest/v1/rpc/${o.rpc}`, {
        method: "POST",
        headers: { apikey: secret, "Content-Type": "application/json" },
        body: JSON.stringify(o.params(lookup)),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`${o.rpc}: HTTP ${res.status}`);

      const env = (await res.json()) as Envelope<Row>;
      if (!env.is_success && env.status_code !== 404) throw new Error(`${o.rpc} failed: ${env.message ?? "unknown"}`);

      const row = env.is_success ? env.data?.[0] : undefined;
      const value = row ? o.map(row) : null;
      cache.set(lookup, { at: Date.now(), value });
      return value;
    },
  };
}

/** What the platform's shared resolver (bf_fn_resolve_host) knows about a host. */
export type ResolvedTenant = { host: string; primaryHost: string; isPrimary: boolean; publicKey: string; tenantCode: string; status: string };
type PlatformRow = { host: string; primary_host: string; is_primary: boolean; public_key: string; tenant_code: string; status: string };

/** The resolver most products use: bf_fn_resolve_host for one product code. */
export function platformHostResolver(productCode: string): HostResolver<ResolvedTenant> {
  return createHostResolver<PlatformRow, ResolvedTenant>({
    rpc: "bf_fn_resolve_host",
    params: (lookup) => ({ p_product_code: productCode, p_host: lookup }),
    map: (r) => ({ host: r.host, primaryHost: r.primary_host, isPrimary: r.is_primary, publicKey: r.public_key, tenantCode: r.tenant_code, status: r.status }),
  });
}
