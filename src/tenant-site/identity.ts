/**
 * What makes one tenant-site product differ from another, written once in the product and passed to every kit factory.
 * Nothing here is derived by a naming rule: a cookie or header name is whatever the product already uses, so a product can
 * adopt the kit without renaming anything its visitors or sessions already carry.
 */
export type TenantSiteIdentity = {
  /** The platform product code, e.g. "acme". */
  productCode: string;
  /** The free address suffix with its leading dot, e.g. ".acme.example.test". A tenant opens at <tenant code><suffix>. */
  hostSuffix: string;
  /** The environment variable that names the tenant opened on bare localhost. */
  devTenantEnv: string;
  /** The cookie that carries a staff Google sign-in across the relay host. */
  googleCookie: string;
  /** Request headers the proxy sets for pages (and strips from the browser's own request first). */
  headers: { key: string; primaryHost: string; host: string; tenant: string };
};

/** One DNS label as a tenant code: lower case letters, digits and hyphens, not starting or ending with a hyphen, at most 63. */
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
export const isTenantLabel = (code: string): boolean => LABEL.test(code);

/** The header names as a list, for stripping them from an incoming request. */
export const tenantHeaderList = (id: TenantSiteIdentity): string[] => [id.headers.key, id.headers.primaryHost, id.headers.host, id.headers.tenant];
