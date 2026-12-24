import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createGoogleRelayRoutes, defaultLanding } from "../src/tenant-site/google-routes";
import { googleSeal, bindingOf } from "../src/tenant-site/google-seal";
import { lookupHost } from "../src/tenant-site/host";
import type { TenantSiteIdentity } from "../src/tenant-site/identity";

const id: TenantSiteIdentity = { productCode: "acme", hostSuffix: ".acme.example.test", devTenantEnv: "ACME_DEV_TENANT", googleCookie: "ac_google", headers: { key: "k", primaryHost: "p", host: "h", tenant: "t" } };
const { seal, open } = googleSeal(id);
const RELAY = "login.acme.example.test";

class FakeGoogleError extends Error { constructor(public code: string) { super("x"); } }
const m = {
  configured: vi.fn(), start: vi.fn(), exchange: vi.fn(),
  portal: vi.fn(), resolve: vi.fn(), signIn: vi.fn(), out: vi.fn(), rpc: vi.fn(), enter: vi.fn(),
};
const routes = createGoogleRelayRoutes(id, {
  google: () => ({ configured: m.configured, startSignIn: m.start, exchangeCode: m.exchange, stateSecret: "key" }),
  getTenantRequest: async () => m.portal(),
  resolveHost: (l) => m.resolve(l),
  lookupHost: (raw, dev) => lookupHost(raw, dev, id),
  createClient: async () => ({ auth: { signInWithIdToken: m.signIn, signOut: m.out } }),
  callRpc: (_c, fn) => m.rpc(fn),
  mayEnter: async () => m.enter(),
  isGoogleError: (e): e is { code: string } => e instanceof FakeGoogleError,
});

const now = () => Math.floor(Date.now() / 1000);

beforeEach(() => {
  for (const f of Object.values(m)) f.mockReset();
  m.portal.mockReturnValue({ host: "homes.example.test", primaryHost: "homes.example.test", tenantCode: "acme" });
  m.configured.mockReturnValue(true);
  m.start.mockImplementation((_o: string, next: string) => ({ url: "https://accounts.google.com/auth?state=random", pending: { state: "random", nonce: "n", verifier: "v", next } }));
  m.exchange.mockResolvedValue({ idToken: "id-token", nonce: "n" });
  m.resolve.mockResolvedValue({ isPrimary: true });
  m.signIn.mockResolvedValue({ error: null });
  m.out.mockResolvedValue({});
  m.enter.mockResolvedValue(true);
  vi.stubEnv("ACME_DEV_TENANT", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("start", () => {
  const ask = (q = "") => routes.start(new NextRequest(`https://homes.example.test/admin/auth/google${q}`));
  it("sends the browser to Google with a sealed state for this host, keeping the binding value in a cookie", async () => {
    const res = await ask("?next=/admin/leads");
    expect(m.start).toHaveBeenCalledWith("https://login.acme.example.test", "/admin/leads");
    const state = new URL(res.headers.get("location")!).searchParams.get("state")!;
    const cookie = JSON.parse(res.cookies.get("ac_google")!.value);
    expect(cookie).toEqual({ browser: expect.any(String), next: "/admin/leads" });
    expect(open("state", state, "key", now())).toMatchObject({ host: "homes.example.test", bind: bindingOf(cookie.browser), verifier: "v", nonce: "n" });
    expect(res.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(res.headers.get("set-cookie")).toMatch(/SameSite=lax/i);
    expect(res.headers.get("set-cookie")).toMatch(/Path=\/admin\/auth\/google/i);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
  it("never remembers another site", async () => {
    await ask("?next=https://evil.example");
    expect(m.start).toHaveBeenCalledWith(expect.any(String), "/admin");
  });
  it("uses the address in use locally, and the primary address otherwise", async () => {
    m.portal.mockReturnValue({ host: "demo.localhost:3090", primaryHost: "demo.acme.example.test", tenantCode: "demo" });
    await ask();
    expect(m.start).toHaveBeenLastCalledWith("http://localhost:3090", "/admin");
    m.portal.mockReturnValue({ host: "old.example.test", primaryHost: "homes.example.test", tenantCode: "demo" });
    const res = await ask();
    expect(open("state", new URL(res.headers.get("location")!).searchParams.get("state")!, "key", now())?.host).toBe("homes.example.test");
  });
  it("says so when Google is not set up, and sets no cookie", async () => {
    m.configured.mockReturnValue(false);
    const res = await ask();
    expect(res.headers.get("location")).toBe("/admin/login?e=google_unavailable");
    expect(res.headers.get("set-cookie")).toBeNull();
  });
});

describe("callback (relay host)", () => {
  const state = (key = "key", host = "homes.example.test") => seal("state", { host, bind: "b1", verifier: "v", nonce: "n" }, key, now());
  const ask = (q: string, host = RELAY) => routes.callback(new NextRequest(`https://${host}/auth/google/callback${q}`, { headers: { host } }));
  const target = (res: Response) => new URL(res.headers.get("location")!);

  it("exchanges the code here and sends the tenant host only a ticket sealed for it", async () => {
    const s = state();
    const res = await ask(`?code=the-google-code&state=${s}&scope=email&next=https://evil.example`);
    expect(res.status).toBe(303);
    expect(m.exchange).toHaveBeenCalledWith({ code: "the-google-code", state: s, origin: "https://login.acme.example.test", pending: { state: s, verifier: "v", nonce: "n", next: "" } });
    const to = target(res);
    expect(to.origin + to.pathname).toBe("https://homes.example.test/admin/auth/google/finish");
    expect([...to.searchParams.keys()]).toEqual(["ticket"]);
    expect(to.toString()).not.toMatch(/the-google-code|id-token/);
    expect(open("ticket", to.searchParams.get("ticket"), "key", now())).toMatchObject({ host: "homes.example.test", bind: "b1", idToken: "id-token", nonce: "n" });
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
  });
  it("never passes the code on, even when the exchange fails, and logs the code only", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    m.exchange.mockRejectedValue(new FakeGoogleError("bad_audience"));
    expect(target(await ask(`?code=the-google-code&state=${state()}`)).search).toBe("?error=failed");
    expect(warn).toHaveBeenCalledWith("google sign-in refused:", "bad_audience");
    m.exchange.mockRejectedValue(new Error("account person@example.test refused"));
    await ask(`?code=the-google-code&state=${state()}`);
    expect(warn).toHaveBeenLastCalledWith("google sign-in refused:", "unknown");
    warn.mockRestore();
  });
  it("passes Google's refusal on in fixed words", async () => {
    expect(target(await ask(`?error=access_denied&state=${state()}`)).search).toBe("?error=access_denied");
    expect(target(await ask(`?error=<script>&state=${state()}`)).search).toBe("?error=failed");
    expect(target(await ask(`?state=${state()}`)).search).toBe("?error=failed");
    expect(m.exchange).not.toHaveBeenCalled();
  });
  it("redirects nowhere without a state we sealed", async () => {
    for (const q of ["?code=c", "?code=c&state=abc", `?code=c&state=${state("other", "evil.example")}`, `?code=c&state=${seal("ticket", { host: "homes.example.test", bind: "b", idToken: "t", nonce: "n" }, "key", now())}`]) {
      const res = await ask(q);
      expect(res.status, q).toBe(400);
      expect(res.headers.get("location")).toBeNull();
    }
    expect(m.exchange).not.toHaveBeenCalled();
  });
  it.each([["unknown", null], ["no longer the main address", { isPrimary: false }]])("refuses a host that is %s", async (_, portal) => {
    m.resolve.mockResolvedValue(portal);
    expect((await ask(`?code=c&state=${state()}`)).status).toBe(400);
    expect(m.exchange).not.toHaveBeenCalled();
  });
  it("refuses when the host cannot be checked", async () => {
    m.resolve.mockRejectedValue(new Error("down"));
    expect((await ask(`?code=c&state=${state()}`)).status).toBe(503);
    expect(m.exchange).not.toHaveBeenCalled();
  });
  it("does not exist on a tenant host", async () => {
    expect((await ask(`?code=c&state=${state()}`, "homes.example.test")).status).toBe(404);
    expect((await ask(`?code=c&state=${state()}`, "login.acme.example.test.evil.example")).status).toBe(404);
  });
  it("production: a state naming a local host is refused, nothing is exchanged; a real host is let through", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await ask(`?code=c&state=${state("key", "demo.localhost:3090")}`, "localhost:3090")).status).toBe(400);
    expect(m.exchange).not.toHaveBeenCalled();
    expect((await ask(`?code=c&state=${state()}`)).status).toBe(303);
  });
  it("development: a local host in the state is accepted on bare localhost, over http", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = await ask(`?code=c&state=${state("key", "demo.localhost:3090")}`, "localhost:3090");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")!.startsWith("http://demo.localhost:3090/admin/auth/google/finish")).toBe(true);
  });
  it("is told the host's lookup address, and uses the dev tenant on a bare local host", async () => {
    vi.stubEnv("ACME_DEV_TENANT", "dev1");
    await ask(`?code=c&state=${state("key", "localhost:3090")}`, "localhost:3090");
    expect(m.resolve).toHaveBeenCalledWith("dev1.acme.example.test");
  });
});

describe("finish (tenant host)", () => {
  const ticket = (over: Record<string, string> = {}, at = now()) => seal("ticket", { host: "homes.example.test", bind: bindingOf("mine"), idToken: "t", nonce: "n", ...over }, "key", at);
  const cookie = (next = "/admin/leads", browser = "mine") => JSON.stringify({ browser, next });
  const ask = (q = `?ticket=${ticket()}`, value: string | null = cookie()) =>
    routes.finish(new NextRequest(`https://homes.example.test/admin/auth/google/finish${q}`, value === null ? {} : { headers: { cookie: `ac_google=${encodeURIComponent(value)}` } }));
  const member = (code = "acme", home = 7, entered = home) =>
    m.rpc.mockImplementation(async (fn: string) => ({ data: fn === "fn_get_profile" ? [{ tenant_id: home, tenant: { id: entered, code } }] : null, error: null }));
  const where = (res: Response) => res.headers.get("location");
  beforeEach(() => member());

  it("signs a team member in and goes where they were going, dropping the handshake cookie", async () => {
    const res = await ask();
    expect(m.signIn).toHaveBeenCalledWith({ provider: "google", token: "t", nonce: "n" });
    expect(where(res)).toBe("/admin/leads");
    expect(res.headers.get("set-cookie")).toMatch(/ac_google=;.*Max-Age=0/i);
    expect(m.out).not.toHaveBeenCalled();
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
  it.each([
    ["another host", () => ask(`?ticket=${ticket({ host: "other.example.test" })}`)],
    ["another browser", () => ask(undefined, cookie("/admin", "theirs"))],
    ["an expired ticket", () => ask(`?ticket=${ticket({}, now() - 120)}`)],
    ["a made up ticket", () => ask("?ticket=abc")],
    ["a ticket sealed with another key", () => ask(`?ticket=${seal("ticket", { host: "homes.example.test", bind: bindingOf("mine"), idToken: "t", nonce: "n" }, "x", now())}`)],
    ["a state used as a ticket", () => ask(`?ticket=${seal("state", { host: "homes.example.test", bind: bindingOf("mine"), verifier: "v", nonce: "n" }, "key", now())}`)],
    ["a code instead of a ticket", () => ask("?code=c&state=s")],
    ["no cookie", () => ask(undefined, null)],
    ["an unreadable cookie", () => ask(undefined, "null")],
    ["a cookie without a browser value", () => ask(undefined, JSON.stringify({ next: "/admin" }))],
  ])("makes no session from %s, and leaves the cookie alone", async (_, run) => {
    const res = await run();
    expect(where(res)).toMatch(/^\/admin\/login\?e=/);
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(m.signIn).not.toHaveBeenCalled();
  });
  it("passes on a refusal or a failure without touching a sign-in under way", async () => {
    const cancelled = await ask("?error=access_denied");
    expect(where(cancelled)).toBe("/admin/login?e=google_cancelled");
    expect(cancelled.headers.get("set-cookie")).toBeNull();
    expect(where(await ask("?error=failed"))).toBe("/admin/login?e=google_failed");
    expect(where(await ask("?"))).toBe("/admin/login?e=signin_incomplete");
  });
  it("says so when the auth service refuses, and spends the cookie", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    m.signIn.mockResolvedValue({ error: { code: "bad" } });
    const res = await ask();
    expect(where(res)).toBe("/admin/login?e=google_failed");
    expect(res.headers.get("set-cookie")).toMatch(/Max-Age=0/i);
  });
  it.each([
    ["another tenant's account", () => member("bloom")],
    ["staff who have entered this tenant", () => member("acme", 1, 7)],
    ["an account without access", () => m.enter.mockResolvedValue(false)],
    ["an access check that answers something odd", () => m.enter.mockResolvedValue("yes" as never)],
    ["an account that cannot be read", () => m.rpc.mockResolvedValue({ data: null, error: "down" })],
    ["an unknown tenant", () => (m.portal.mockReturnValue({ host: "homes.example.test", primaryHost: "homes.example.test", tenantCode: "" }), member(""))],
  ])("refuses %s and signs this browser out", async (_, arrange) => {
    arrange();
    const res = await ask();
    expect(where(res)).toBe("/admin/login?e=no_access");
    expect(m.out).toHaveBeenCalledWith({ scope: "local" });
    expect(res.headers.get("set-cookie")).toMatch(/Max-Age=0/i);
  });
  it.each([
    ["/admin/%E2%82%AC", "/admin/%E2%82%AC"],
    ["/admin/€", "/admin/%E2%82%AC"],
    ["/admin/a\r\nb", "/admin/ab"],
    ["/admin/../buy", "/admin"],
    ["/admin/auth/google", "/admin"],
    ["https://evil.example", "/admin"],
    ["//evil.example", "/admin"],
    ["/adminx", "/admin"],
  ])("lands safely for next %j", async (next, path) => {
    expect(where(await ask(undefined, cookie(next)))).toBe(path);
  });
  it("lets a product choose where to land", async () => {
    const own = createGoogleRelayRoutes(id, { google: () => ({ stateSecret: "key" } as never), getTenantRequest: async () => m.portal(), createClient: async () => ({ auth: { signInWithIdToken: m.signIn, signOut: m.out } }), callRpc: (_c: unknown, fn: string) => m.rpc(fn), mayEnter: async () => true, landing: () => "/admin/home" } as never);
    const res = await own.finish(new NextRequest(`https://homes.example.test/x?ticket=${ticket()}`, { headers: { cookie: `ac_google=${encodeURIComponent(cookie())}` } }));
    expect(where(res)).toBe("/admin/home");
  });
});

describe("defaultLanding", () => {
  it("stays inside /admin and out of the sign-in steps", () => {
    expect(defaultLanding("/admin/leads?x=1")).toBe("/admin/leads?x=1");
    expect(defaultLanding("")).toBe("/admin");
    expect(defaultLanding("/admin/auth/google/finish")).toBe("/admin");
  });
});
