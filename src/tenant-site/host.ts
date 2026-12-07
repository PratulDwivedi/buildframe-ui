import { isTenantLabel, type TenantSiteIdentity } from "./identity";

/**
 * Which host to look up for a request.
 *
 * A real host is looked up as it is (lower case, without port or trailing dot). In development a tenant is opened as
 * `<tenant code>.localhost:<port>`, which stands for `<tenant code><hostSuffix>`, and bare localhost (or 127.0.0.1) opens the
 * tenant named by the dev tenant value. Each `.localhost` host keeps its own cookies, so other apps' sessions stay out.
 * The caller reads its own environment variable and passes the value in: this function reads nothing.
 */
export function lookupHost(rawHost: string, devTenant: string | undefined, id: Pick<TenantSiteIdentity, "hostSuffix">): { lookup: string | null; isDev: boolean } {
  const host = rawHost.trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  if (host === "") return { lookup: null, isDev: false };

  if (host === "localhost" || host === "127.0.0.1") {
    const code = devTenant?.trim().toLowerCase();
    return { lookup: code && isTenantLabel(code) ? code + id.hostSuffix : null, isDev: true };
  }
  if (host.endsWith(".localhost")) {
    const code = host.slice(0, -".localhost".length);
    return { lookup: isTenantLabel(code) ? code + id.hostSuffix : null, isDev: true };
  }
  return { lookup: host, isDev: false };
}
