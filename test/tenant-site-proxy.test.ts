// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTenantProxy, type ProxyTenant } from "../src/tenant-site/proxy";
import type { TenantSiteIdentity } from "../src/tenant-site/identity";

const id: TenantSiteIdentity = {
  productCode: "acme",
  hostSuffix: ".acme.example.test",
  devTenantEnv: "ACME_DEV_TENANT",
  googleCookie: "ac_google",
  headers: { key: "x-acme-key", primaryHost: "x-acme-primary-host", host: "x-acme-host", tenant: "x-acme-tenant" },
};
const PRIMARY = "shop.acme.example.test";
const tenant: ProxyTenant = { primaryHost: PRIMARY, isPrimary: true, publicKey: "pk_shop", tenantCode: "shop" };
const forged = { "x-acme-key": "forged", "x-acme-primary-host": "evil.example", "x-acme-host": "evil.example", "x-acme-tenant": "other" };

const resolve = vi.fn();
const adminSession = vi.fn();
const onResolveFault = vi.fn();
const make = () =>
  createTenantProxy({
    identity: id,
    openPaths: (path, rawHost) => path === "/api/open" || (rawHost === "login.acme.example.test" && path === "/relay"),
    resolve,
    notFound: (rawHost, hint) => `none ${rawHost} ${hint ?? "-"}`,
    onResolveFault,
    devHint: "open <code>.localhost",
    isAdminPath: (path) => path.startsWith("/admin"),
    adminSession,
  });

const req = (host: string, path = "/", headers: Record<string, string> = {}) =>
  new NextRequest(`https://${host.replace(/:\d+$/, "")}${path}`, { headers: { host, ...headers } });
const sent = (res: Response, name: string) => res.headers.get(`x-middleware-request-${name}`);
const passes = (res: Response) => res.headers.get("x-middleware-next") === "1";

beforeEach(() => {
  resolve.mockReset().mockResolvedValue(tenant);
  adminSession.mockReset().mockResolvedValue(new Response("admin"));
  onResolveFault.mockReset().mockReturnValue(new Response("down", { status: 503 }));
});
afterEach(() => vi.unstubAllEnvs());

describe("createTenantProxy", () => {
  it("passes an open path untouched and looks nothing up", async () => {
    const res = await make()(req("anything.example", "/api/open", forged));
    expect(passes(res)).toBe(true);
    expect(res.headers.get("x-middleware-override-headers")).toBeNull();
    expect(resolve).not.toHaveBeenCalled();
  });

  it("asks openPaths with the host as sent, so a host-bound path is open on that host only", async () => {
    await make()(req("login.acme.example.test", "/relay"));
    expect(resolve).not.toHaveBeenCalled();
    await make()(req(PRIMARY, "/relay"));
    expect(resolve).toHaveBeenCalledWith(PRIMARY);
  });

  it("sets the identity's headers from the answer, over anything the browser sent", async () => {
    const res = await make()(req(PRIMARY, "/x", forged));
    expect(sent(res, "x-acme-key")).toBe("pk_shop");
    expect(sent(res, "x-acme-primary-host")).toBe(PRIMARY);
    expect(sent(res, "x-acme-host")).toBe(PRIMARY);
    expect(sent(res, "x-acme-tenant")).toBe("shop");
  });

  it("answers 404, noindex, with the hint on development hosts only", async () => {
    resolve.mockResolvedValue(null);
    const live = await make()(req("nobody.example", "/", forged));
    expect(live.status).toBe(404);
    expect(live.headers.get("x-robots-tag")).toBe("noindex");
    expect(live.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await live.text()).toBe("none nobody.example -");
    expect(await (await make()(req("x.localhost:3000"))).text()).toBe("none x.localhost:3000 open <code>.localhost");
  });

  it("answers a resolver failure with the product's fault response, passing the error", async () => {
    const error = new Error("down");
    resolve.mockRejectedValue(error);
    const res = await make()(req(PRIMARY, "/admin"));
    expect(res.status).toBe(503);
    expect(onResolveFault).toHaveBeenCalledWith(error);
    expect(adminSession).not.toHaveBeenCalled();
  });

  it("sends a non-primary host to the primary one with 307, keeping path and query", async () => {
    resolve.mockResolvedValue({ ...tenant, isPrimary: false });
    const res = await make()(req("old.example.com", "/a/b%20c?q=1&r=%2F"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(`https://${PRIMARY}/a/b%20c?q=1&r=%2F`);
    expect(adminSession).not.toHaveBeenCalled();
  });

  it.each(["//evil.example/x", "/\\evil.example/x", "///evil.example"])("never redirects off the primary host for the path %s", async (path) => {
    resolve.mockResolvedValue({ ...tenant, isPrimary: false });
    const res = await make()(new NextRequest(`https://old.example.com${path}`, { headers: { host: "old.example.com" } }));
    expect(new URL(res.headers.get("location")!).host).toBe(PRIMARY);
  });

  it("does not redirect in development, and reads the dev tenant from the identity's variable at request time", async () => {
    resolve.mockResolvedValue({ ...tenant, isPrimary: false });
    const proxy = make();
    vi.stubEnv("ACME_DEV_TENANT", "shop");
    const res = await proxy(req("localhost:3000"));
    expect(passes(res)).toBe(true);
    expect(resolve).toHaveBeenCalledWith(PRIMARY);
  });

  it("hands console paths, with clean headers, to the admin hook and returns its answer", async () => {
    const res = await make()(req(PRIMARY, "/admin/x", forged));
    expect(await res.text()).toBe("admin");
    expect((adminSession.mock.calls[0][1] as Headers).get("x-acme-key")).toBe("pk_shop");
    await make()(req(PRIMARY, "/page"));
    expect(adminSession).toHaveBeenCalledTimes(1);
  });

  it("with a session hook, calls it for every tenant path and never for an open or unknown one", async () => {
    const session = vi.fn().mockResolvedValue(new Response("session"));
    const proxy = createTenantProxy({ identity: id, openPaths: (p) => p === "/api/open", resolve, notFound: () => "", onResolveFault, session });
    expect(await (await proxy(req(PRIMARY, "/page", forged))).text()).toBe("session");
    expect((session.mock.calls[0][1] as Headers).get("x-acme-tenant")).toBe("shop");
    await proxy(req(PRIMARY, "/api/open"));
    resolve.mockResolvedValue(null);
    await proxy(req("nobody.example", "/account"));
    expect(session).toHaveBeenCalledTimes(1);
  });
});
