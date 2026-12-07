import { beforeEach, describe, expect, it, vi } from "vitest";

let incoming = new Headers();
vi.mock("next/headers", () => ({ headers: async () => incoming }));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <F,>(fn: F) => fn }));

import { createTenantContext } from "../src/tenant-site/context";
import type { TenantSiteIdentity } from "../src/tenant-site/identity";

const identity: TenantSiteIdentity = { productCode: "acme", hostSuffix: ".acme.example.test", devTenantEnv: "ACME_DEV_TENANT", googleCookie: "ac_google", headers: { key: "x-a-key", primaryHost: "x-a-primary", host: "x-a-host", tenant: "x-a-tenant" } };

beforeEach(() => {
  incoming = new Headers();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://p.example.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "pub");
});

describe("getTenantRequest", () => {
  it("reads the header names the identity gives", async () => {
    incoming = new Headers({ "x-a-key": "pk1", "x-a-primary": "demo.example", "x-a-host": "demo.example", "x-a-tenant": "demo" });
    const { getTenantRequest } = createTenantContext({ identity, createClient: vi.fn() });
    expect(await getTenantRequest()).toEqual({ publicKey: "pk1", primaryHost: "demo.example", host: "demo.example", tenantCode: "demo" });
  });
  it("refuses a request the proxy did not resolve, and ignores another product's header", async () => {
    incoming = new Headers({ "x-other-key": "pk1" });
    const { getTenantRequest } = createTenantContext({ identity, createClient: vi.fn() });
    await expect(getTenantRequest()).rejects.toThrow("No tenant");
  });
});

describe("tenantClient", () => {
  it("is built with the platform key and the tenant's key in x-api-key, once per tenant key", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { v: 1 }, error: null });
    const createClient = vi.fn().mockReturnValue({ rpc });
    const { tenantClient } = createTenantContext({ identity, createClient });
    const c = tenantClient("pk1");
    expect(tenantClient("pk1")).toBe(c);
    expect(createClient).toHaveBeenCalledTimes(1);
    expect(createClient.mock.calls[0]).toEqual(["https://p.example.test", "pub", { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { "x-api-key": "pk1" } } }]);
    expect(await c.rpc("fn_x", { a: 1 })).toEqual({ data: { v: 1 }, error: null });
    expect(rpc).toHaveBeenCalledWith("fn_x", { a: 1 });
    tenantClient("pk2");
    expect(createClient).toHaveBeenCalledTimes(2);
  });
  it("runs the transform on every answer and passes an error as its message only", async () => {
    const rpc = vi.fn().mockResolvedValueOnce({ data: "a", error: null }).mockResolvedValueOnce({ data: null, error: { message: "bad", code: "X" } });
    const { tenantClient } = createTenantContext({ identity, createClient: () => ({ rpc }), transform: (d) => (typeof d === "string" ? (d + "!" as never) : d) });
    const c = tenantClient("pk");
    expect((await c.rpc("f")).data).toBe("a!");
    expect(await c.rpc("f")).toEqual({ data: null, error: { message: "bad" } });
  });
  it("refuses to run without the environment", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    expect(() => createTenantContext({ identity, createClient: vi.fn() }).tenantClient("pk")).toThrow("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  });
});
