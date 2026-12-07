import type { TenantSiteIdentity } from "./identity";

/**
 * Google accepts only exact return addresses, and tenants have any number of hosts, so every sign-in returns to ONE: the
 * relay host `login<hostSuffix>`. `login` must be a reserved tenant code in the platform, so no tenant can hold this host.
 * Pure: no environment is read here.
 */
const LOCAL = /^(?:(?:[a-z0-9-]+\.)*localhost|127\.0\.0\.1)(:\d+)?$/i;

export function googleRelay(id: Pick<TenantSiteIdentity, "hostSuffix">) {
  const RELAY_HOST = `login${id.hostSuffix}`;
  /** The path the shared handshake registers with Google (googleRedirectUri). */
  const RELAY_PATH = "/auth/google/callback";

  const isLocalHost = (host: string) => LOCAL.test(host);

  /** The host a sign-in belongs to: the address in use locally, otherwise the tenant's primary address. */
  const signInHost = (host: string, primaryHost: string) => (isLocalHost(host) ? host : primaryHost).toLowerCase();

  /** The origin Google returns to, for a sign-in started on `host`. */
  function relayOrigin(host: string): string {
    const local = LOCAL.exec(host);
    return local ? `http://localhost${local[1] ?? ""}` : `https://${RELAY_HOST}`;
  }

  /** Whether this request is Google coming back to the relay. Bare localhost stands for it in development. */
  function isGoogleRelay(rawHost: string, path: string): boolean {
    if (path !== RELAY_PATH) return false;
    const host = rawHost.toLowerCase();
    return host === RELAY_HOST || /^localhost(:\d+)?$/.test(host);
  }

  return { RELAY_HOST, RELAY_PATH, isLocalHost, signInHost, relayOrigin, isGoogleRelay };
}
