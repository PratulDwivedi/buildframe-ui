import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import type { TenantSiteIdentity } from "./identity";

/** The tenant this request is for, as the proxy resolved it from the host. */
export type TenantRequest = { publicKey: string; primaryHost: string; host: string; tenantCode: string };

/** What a tenant site needs of a client: database functions only. */
export type TenantClient = { rpc(fn: string, params?: Record<string, unknown>): Promise<{ data: unknown; error: { message: string } | null }> };

/** The part of a supabase-js client this needs, so the package does not depend on supabase-js. The product passes its own `createClient`. */
type BaseClient = { rpc(fn: string, params?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export type CreateClient = (url: string, key: string, options: { auth: { persistSession: false; autoRefreshToken: false }; global: { headers: Record<string, string> } }) => BaseClient;

/**
 * The consumer side of the proxy's headers, and the client that calls the database AS THE TENANT SITE: the platform's
 * publishable key gets through the API gateway (role anon), and the tenant's publishable key in x-api-key is what the
 * database turns into the tenant. It can reach only functions mapped public, and each of those checks the entitlement itself.
 * `transform` runs on every answer (the usual one rewrites storage addresses to the tenant's own /files addresses).
 */
export function createTenantContext(o: { identity: TenantSiteIdentity; createClient: CreateClient; transform?: <T>(data: T) => T }) {
  const h = o.identity.headers;
  const getTenantRequest = cache(async (): Promise<TenantRequest> => {
    const req = await headers();
    const publicKey = req.get(h.key);
    if (!publicKey) throw new Error("No tenant for this request (the proxy did not resolve the host)");
    return { publicKey, primaryHost: req.get(h.primaryHost) ?? "", host: req.get(h.host) ?? "", tenantCode: req.get(h.tenant) ?? "" };
  });

  const clients = new Map<string, TenantClient>();
  function tenantClient(publicKey: string): TenantClient {
    const existing = clients.get(publicKey);
    if (existing) return existing;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    const base = o.createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { "x-api-key": publicKey } } });
    const client: TenantClient = {
      async rpc(fn, params) {
        const { data, error } = await base.rpc(fn, params);
        return { data: o.transform ? o.transform(data) : data, error: error ? { message: error.message } : null };
      },
    };
    clients.set(publicKey, client);
    return client;
  }
  return { getTenantRequest, tenantClient };
}
