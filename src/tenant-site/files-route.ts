import { answerHeaders, parseFilePath, safeRange, storageUrl } from "../files/address";
import type { TenantSiteIdentity } from "./identity";

/**
 * The GET handler of a product's /files/[...path] route: a public file on the tenant's own address,
 * /files/<tenant id>/<product>/<file>. Every refusal is the same plain 404. The HOST decides the tenant, in the database
 * (the `fileAllowed` collaborator): a domain can never serve another tenant's file, whatever id is in the address. The proxy
 * must leave this path alone (its matcher), so the host is resolved here.
 *
 * Collaborators are arguments, so the product's own wrapper modules (and their test mocks) stay in charge:
 * `fileAllowed(product, host, tenantId)` and `lookupHost(rawHost, devTenant)`.
 *
 * Usage, in app/files/[...path]/route.ts: `export const GET = createFilesRoute({ id: tenantSite, fileAllowed, lookupHost });`
 */
const notFound = (maxAge = 30) =>
  new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": `public, max-age=0, s-maxage=${maxAge}`, "X-Robots-Tag": "noindex" } });
const tryAgain = () => new Response("Try again in a minute", { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" } });

export function createFilesRoute(o: {
  id: TenantSiteIdentity;
  fileAllowed: (product: string, host: string, tenantId: number) => Promise<boolean>;
  lookupHost: (rawHost: string, devTenant: string | undefined) => { lookup: string | null; isDev: boolean };
}) {
  return async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }): Promise<Response> {
    const address = parseFilePath((await params).path ?? [], o.id.productCode);
    if (!address) return notFound();

    const { lookup } = o.lookupHost(request.headers.get("host") ?? "", process.env[o.id.devTenantEnv]);
    if (!lookup) return notFound();

    let allowed: boolean;
    try {
      allowed = await o.fileAllowed(o.id.productCode, lookup, address.tenantId);
    } catch {
      return tryAgain();
    }
    if (!allowed) return notFound();

    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!base) return tryAgain();
    const range = safeRange(request.headers.get("range"));
    let upstream: Response;
    try {
      upstream = await fetch(storageUrl(base, address), { headers: range ? { Range: range } : {}, cache: "no-store" });
    } catch {
      return tryAgain();
    }
    if (upstream.status !== 200 && upstream.status !== 206) {
      return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
    }
    const headers = answerHeaders(address, upstream.headers);
    if (!headers) return notFound();
    return new Response(upstream.body, { status: upstream.status, headers });
  };
}
