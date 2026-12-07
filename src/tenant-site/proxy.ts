import { NextResponse, type NextRequest } from "next/server";
import { lookupHost } from "./host";
import { tenantHeaderList, type TenantSiteIdentity } from "./identity";
import type { ResolvedTenant } from "./resolve";

/** What the proxy needs to know about a tenant. A product with its own resolver maps its answer to this. */
export type ProxyTenant = Pick<ResolvedTenant, "primaryHost" | "isPrimary" | "publicKey" | "tenantCode">;

type SessionHook = (request: NextRequest, forwarded: Headers) => Response | Promise<Response>;

export type TenantProxyOptions = {
  identity: TenantSiteIdentity;
  /**
   * Paths that belong to no tenant (scheduled jobs, sign up, the Google relay). They are passed on UNTOUCHED, browser headers
   * included, so a route behind one must never read the tenant headers and must check its own caller.
   */
  openPaths(path: string, rawHost: string): boolean;
  /** Null means "no such tenant". A throw means the answer is unknown and becomes `onResolveFault`, never a 404. */
  resolve(lookup: string): Promise<ProxyTenant | null>;
  /** The body of the 404 page. */
  notFound(rawHost: string, hint: string | undefined): string;
  /** The answer when the resolver fails. Make it a 503 with Retry-After, so no crawler drops the site. */
  onResolveFault(error: unknown): Response;
  /** Added to the 404 page on development hosts only. */
  devHint?: string;
} & (
  | { /** Runs for console paths only. */ isAdminPath(path: string): boolean; adminSession: SessionHook; session?: never }
  | { /** Runs for every tenant request: for a product that refreshes its session on public pages too. */ session: SessionHook; isAdminPath?: never; adminSession?: never }
);

/**
 * The front door of a tenant site: the host decides which tenant this is. In order: open paths pass; the host is looked up;
 * a fault answers `onResolveFault`; an unknown host gets a 404; a non-primary host is sent to the primary one (307, because
 * the main address can change and a cached permanent redirect would loop; never in development); then the tenant headers the
 * identity names are stripped from the browser's request and set from the resolver's answer.
 *
 * This is not an authorisation check: the database decides what a tenant key may read. The product's matcher decides which
 * paths reach this at all, and a path it skips keeps whatever headers the browser sent.
 */
export function createTenantProxy(o: TenantProxyOptions): (request: NextRequest) => Promise<Response> {
  const h = o.identity.headers;
  const strip = tenantHeaderList(o.identity);

  return async function tenantProxy(request) {
    const path = request.nextUrl.pathname;
    const rawHost = request.headers.get("host") ?? "";
    if (o.openPaths(path, rawHost)) return NextResponse.next();

    const { lookup, isDev } = lookupHost(rawHost, process.env[o.identity.devTenantEnv], o.identity);

    let tenant: ProxyTenant | null;
    try {
      tenant = lookup ? await o.resolve(lookup) : null;
    } catch (error) {
      return o.onResolveFault(error);
    }

    if (!tenant) {
      return new NextResponse(o.notFound(rawHost, isDev ? o.devHint : undefined), {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
      });
    }

    if (!isDev && !tenant.isPrimary) {
      // The path is set on the primary origin, not resolved against it: "//other.host/x" must stay a path.
      const target = new URL(`https://${tenant.primaryHost}`);
      target.pathname = path;
      target.search = request.nextUrl.search;
      return NextResponse.redirect(target, 307);
    }

    const forwarded = new Headers(request.headers);
    for (const name of strip) forwarded.delete(name);
    forwarded.set(h.key, tenant.publicKey);
    forwarded.set(h.primaryHost, tenant.primaryHost);
    forwarded.set(h.host, rawHost);
    forwarded.set(h.tenant, tenant.tenantCode);

    if (o.session) return o.session(request, forwarded);
    if (o.isAdminPath(path)) return o.adminSession(request, forwarded);
    return NextResponse.next({ request: { headers: forwarded } });
  };
}
