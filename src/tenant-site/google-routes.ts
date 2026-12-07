import "server-only";

import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext, type AuthMessageCode } from "../auth/messages";
import { googleRelay } from "./google-relay";
import { googleSeal } from "./google-seal";
import type { TenantSiteIdentity } from "./identity";

/**
 * The three routes of staff Google sign-in on a tenant site: start (`/admin/auth/google`), the relay's callback
 * (`/auth/google/callback`, reached through a rewrite) and finish (`/admin/auth/google/finish`). They hold the security
 * logic once; a product passes its collaborators, so its own wrapper modules and test mocks stay in charge.
 *
 * start:    seals the host and handshake values into Google's `state`; the browser keeps only a random value in a cookie.
 * callback: only on the relay host. Exchanges the code HERE and never passes it on (a tenant controls what its own domain
 *           receives); the tenant's host gets only a ticket sealed for itself, good for a minute.
 * finish:   the ticket must name THIS host and match this browser's cookie, the session is made, and the person's OWN
 *           tenant must be this one with access (platform staff who entered a tenant read as that tenant, and a domain's
 *           controller must not gain such a login). Fails closed.
 *
 * Failures travel as codes on /admin/login?e=<code>; the login page holds the words.
 */
type GoogleCollaborator = {
  configured(): boolean;
  startSignIn(origin: string, next: string): { url: string; pending: { verifier: string; nonce: string; state: string; next: string } };
  exchangeCode(o: { code: string; state: string; origin: string; pending: { state: string; verifier: string; nonce: string; next: string } }): Promise<{ idToken: string; nonce: string }>;
  stateSecret: string;
};
type Profile = { tenant_id: number; tenant?: { id: number; code: string } | null };
type AuthClient = { auth: { signInWithIdToken(o: { provider: "google"; token: string; nonce: string }): Promise<{ error: { code?: string; status?: number } | null }>; signOut(o: { scope: "local" }): Promise<unknown> } };

export type GoogleRelayDeps<C extends AuthClient> = {
  /** The product's shared handshake with its Google client, read per call (a test or env change is honoured). */
  google: () => GoogleCollaborator;
  /** The tenant this request is for, from the proxy's headers. */
  getTenantRequest: () => Promise<{ host: string; primaryHost: string; tenantCode: string }>;
  /** Host to tenant (null when unknown); a throw is a fault. */
  resolveHost: (lookup: string) => Promise<{ isPrimary: boolean } | null>;
  lookupHost: (rawHost: string, devTenant: string | undefined) => { lookup: string | null; isDev: boolean };
  /** A server client with the visitor's session cookies. */
  createClient: () => Promise<C>;
  callRpc: <T>(client: C, fn: string) => Promise<{ data: T | null; error: string | null }>;
  /** The product's own access check (for example a function that says the person may open this console). Fails closed. */
  mayEnter: (client: C) => Promise<boolean>;
  /** The shared handshake's error class, so a refusal can be logged by its code only. */
  isGoogleError: (e: unknown) => e is { code: string };
  /** Where to go after sign-in, from the cookie's `next`. Default: a path inside /admin, never back into the sign-in steps. */
  landing?: (next: string) => string;
};

const HEADERS = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
const COOKIE_PATH = "/admin/auth/google";

/** Where to go, as a path that is safe to put in a header (percent encoded) and never back into the sign-in steps. */
export function defaultLanding(next: string): string {
  const url = new URL(safeNext(next, "/admin", "/admin"), "http://x");
  const inside = url.pathname === "/admin" || url.pathname.startsWith("/admin/");
  return inside && !url.pathname.startsWith("/admin/auth/") ? url.pathname + url.search : "/admin";
}

export function createGoogleRelayRoutes<C extends AuthClient>(id: TenantSiteIdentity, deps: GoogleRelayDeps<C>) {
  const relay = googleRelay(id);
  const sealer = googleSeal(id);
  const now = () => Math.floor(Date.now() / 1000);

  /** Starts Google sign-in on the tenant's own host. A GET, so the login page uses a plain link. */
  async function start(req: NextRequest): Promise<NextResponse> {
    const g = deps.google();
    const { host, primaryHost } = await deps.getTenantRequest();
    const target = relay.signInHost(host, primaryHost);
    if (!g.configured() || !target) {
      return new NextResponse(null, { status: 303, headers: { Location: "/admin/login?e=google_unavailable", "Cache-Control": "no-store" } });
    }

    const next = safeNext(req.nextUrl.searchParams.get("next"), "/admin", "/admin");
    const { url, pending } = g.startSignIn(relay.relayOrigin(target), next);
    // Our state replaces the random one. Sealed, it tells the relay which host to answer and carries what the exchange
    // needs; this browser keeps only the random value that the answer must be tied to.
    const browser = randomBytes(32).toString("base64url");
    const state = sealer.seal("state", { host: target, bind: sealer.bindingOf(browser), verifier: pending.verifier, nonce: pending.nonce }, g.stateSecret, now());
    const to = new URL(url);
    to.searchParams.set("state", state);

    const res = NextResponse.redirect(to, 303);
    res.headers.set("Cache-Control", "no-store");
    res.cookies.set(id.googleCookie, JSON.stringify({ browser, next }), {
      httpOnly: true,
      sameSite: "lax", // the way back is a top level GET, which lax allows
      secure: process.env.NODE_ENV === "production",
      path: COOKIE_PATH,
      maxAge: sealer.STATE_SECONDS,
    });
    return res;
  }

  const refuse = (status: number) =>
    new NextResponse("This sign-in could not be completed. Go back to your sign-in page and try again.", {
      status,
      headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
    });

  /** Where Google returns every sign-in. Only on the relay host. */
  async function callback(req: NextRequest): Promise<NextResponse> {
    // The path is fixed here: after the rewrite the request may name either address.
    if (!relay.isGoogleRelay(req.headers.get("host") ?? "", relay.RELAY_PATH)) return refuse(404);

    const params = req.nextUrl.searchParams;
    const state = params.get("state");
    const g = deps.google();
    const sent = sealer.open("state", state, g.stateSecret, now());
    if (!sent || !state) return refuse(400);
    const { host } = sent;

    const local = relay.isLocalHost(host);
    if (local && process.env.NODE_ENV === "production") return refuse(400);
    const { lookup } = deps.lookupHost(host, process.env[id.devTenantEnv]);
    let portal = null;
    try {
      portal = lookup ? await deps.resolveHost(lookup) : null;
    } catch {
      return refuse(503);
    }
    if (!portal || (!local && !portal.isPrimary)) return refuse(400);

    const to = new URL(`${local ? "http" : "https"}://${host}/admin/auth/google/finish`);
    const back = (name: "ticket" | "error", value: string) => {
      to.searchParams.set(name, value);
      return new NextResponse(null, { status: 303, headers: { ...HEADERS, Location: to.toString() } });
    };
    const denied = params.get("error");
    const code = params.get("code");
    if (denied || !code) return back("error", denied === "access_denied" ? "access_denied" : "failed");
    try {
      const pending = { state, verifier: sent.verifier, nonce: sent.nonce, next: "" };
      const identity = await g.exchangeCode({ code, state, origin: relay.relayOrigin(host), pending });
      return back("ticket", sealer.seal("ticket", { host, bind: sent.bind, idToken: identity.idToken, nonce: identity.nonce }, g.stateSecret, now()));
    } catch (e) {
      // The code only: Google's own text can name the account.
      console.warn("google sign-in refused:", deps.isGoogleError(e) ? e.code : "unknown");
      return back("error", "failed");
    }
  }

  const to = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path, ...HEADERS } });
  const fail = (code: AuthMessageCode) => to(`/admin/login?e=${code}`);
  /** Used up: only a ticket that matched drops the cookie, so a stray link cannot end a sign-in under way. */
  function spend(res: NextResponse) {
    res.cookies.set(id.googleCookie, "", { path: COOKIE_PATH, maxAge: 0 });
    return res;
  }
  function readCookie(raw: string | undefined): { browser: string; next: string } | null {
    try {
      const v = JSON.parse(raw ?? "");
      return typeof v?.browser === "string" && v.browser ? { browser: v.browser, next: typeof v.next === "string" ? v.next : "" } : null;
    } catch {
      return null;
    }
  }

  /** Back on the tenant's host. */
  async function finish(req: NextRequest): Promise<NextResponse> {
    const params = req.nextUrl.searchParams;
    const denied = params.get("error");
    if (denied) return fail(denied === "access_denied" ? "google_cancelled" : "google_failed");
    const sealed = params.get("ticket");
    if (!sealed) return fail("signin_incomplete");
    const cookie = readCookie(req.cookies.get(id.googleCookie)?.value);
    if (!cookie) return fail("signin_slow");

    const { host, primaryHost, tenantCode } = await deps.getTenantRequest();
    const ticket = sealer.open("ticket", sealed, deps.google().stateSecret, now());
    if (!ticket) return fail("signin_slow");
    if (ticket.host !== relay.signInHost(host, primaryHost) || ticket.bind !== sealer.bindingOf(cookie.browser)) return fail("google_failed");

    const supabase = await deps.createClient();
    const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: ticket.idToken, nonce: ticket.nonce });
    if (error) {
      console.warn("google sign-in not accepted by auth:", error.code ?? error.status);
      return spend(fail("google_failed"));
    }

    // Every Buildframe product shares one login pool, so a Google session proves nothing about this console. The person's
    // OWN tenant must be this tenant, and the product's own check must agree. Fails closed.
    const [profile, entered] = await Promise.all([deps.callRpc<Profile[]>(supabase, "fn_get_profile"), deps.mayEnter(supabase)]);
    const me = profile.data?.[0];
    const ownTeam = !!tenantCode && me?.tenant?.code === tenantCode && me.tenant_id === me.tenant.id;
    if (!ownTeam || entered !== true) {
      await supabase.auth.signOut({ scope: "local" });
      return spend(fail("no_access"));
    }
    return spend(to((deps.landing ?? defaultLanding)(cookie.next)));
  }

  return { start, callback, finish };
}
