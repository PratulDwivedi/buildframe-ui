import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHostResolver, platformHostResolver } from "../src/tenant-site/resolve";

const found = { is_success: true, status_code: 200, message: "Site found", data: [{ host: "demo.acme.example.test", primary_host: "demo.acme.example.test", is_primary: true, public_key: "pk_abc", tenant_code: "demo", status: "active" }] };
const missing = { is_success: false, status_code: 404, message: "Site not found", data: [] };

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://p.example.test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("platformHostResolver", () => {
  it("asks bf_fn_resolve_host for the product with the secret key and maps the answer", async () => {
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify(found)));
    vi.stubGlobal("fetch", f);
    const r = platformHostResolver("acme");
    expect(await r.resolve("demo.acme.example.test")).toEqual({ host: "demo.acme.example.test", primaryHost: "demo.acme.example.test", isPrimary: true, publicKey: "pk_abc", tenantCode: "demo", status: "active" });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe("https://p.example.test/rest/v1/rpc/bf_fn_resolve_host");
    expect(init.headers.apikey).toBe("sb_secret_test");
    expect(init.cache).toBe("no-store");
    expect(JSON.parse(init.body)).toEqual({ p_product_code: "acme", p_host: "demo.acme.example.test" });
  });
  it("answers null for not found and remembers it", async () => {
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify(missing)));
    vi.stubGlobal("fetch", f);
    const r = platformHostResolver("acme");
    expect(await r.resolve("nobody.example")).toBeNull();
    expect(await r.resolve("nobody.example")).toBeNull();
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("throws on a fault instead of calling it not found, and does not remember a fault", async () => {
    const r = platformHostResolver("acme");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("down", { status: 503 })));
    await expect(r.resolve("a.example")).rejects.toThrow("HTTP 503");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ ...missing, status_code: 500, message: "boom" }))));
    await expect(r.resolve("a.example")).rejects.toThrow("boom");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(found))));
    expect(await r.resolve("a.example")).not.toBeNull();
  });
  it("refuses to run without the secret key or the url", async () => {
    const r = platformHostResolver("acme");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    await expect(r.resolve("a.example")).rejects.toThrow("SUPABASE_SECRET_KEY");
    vi.stubEnv("SUPABASE_SECRET_KEY", "k");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    await expect(r.resolve("a.example")).rejects.toThrow("NEXT_PUBLIC_SUPABASE_URL");
  });
});

describe("createHostResolver", () => {
  it("takes the function name, parameters and mapper as arguments, and expires after the ttl", async () => {
    vi.useFakeTimers();
    const f = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ is_success: true, data: [{ key: "k1", name: "Acme Store" }] })));
    vi.stubGlobal("fetch", f);
    const r = createHostResolver<{ key: string; name: string }, string>({ rpc: "acme_fn_resolve_host", params: (h) => ({ p_host: h }), map: (row) => row.key + ":" + row.name });
    expect(await r.resolve("s.example")).toBe("k1:Acme Store");
    expect(f.mock.calls[0][0]).toBe("https://p.example.test/rest/v1/rpc/acme_fn_resolve_host");
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ p_host: "s.example" });
    await r.resolve("s.example");
    expect(f).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_001);
    await r.resolve("s.example");
    expect(f).toHaveBeenCalledTimes(2);
    r.clearCache();
    await r.resolve("s.example");
    expect(f).toHaveBeenCalledTimes(3);
  });
  it("keeps one cache per resolver", async () => {
    const f = vi.fn().mockImplementation(async () => new Response(JSON.stringify(missing)));
    vi.stubGlobal("fetch", f);
    const a = platformHostResolver("acme"), b = platformHostResolver("acme");
    await a.resolve("x.example");
    await b.resolve("x.example");
    expect(f).toHaveBeenCalledTimes(2);
  });
});
