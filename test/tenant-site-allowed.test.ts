import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAllowedCache, fileAllowed } from "../src/tenant-site/allowed";

const calls: { url: string; body: unknown; apikey: string }[] = [];
const answer = (ok: boolean, status = 200) =>
  vi.fn(async (url: string, init: { body: string; headers: Record<string, string> }) => {
    calls.push({ url, body: JSON.parse(init.body), apikey: init.headers.apikey });
    return new Response(JSON.stringify({ is_success: ok }), { status });
  });

beforeEach(() => {
  calls.length = 0;
  clearAllowedCache();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://p.example.test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "secret");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("fileAllowed", () => {
  it("asks the platform function with the product, the host and the id, and remembers the answer", async () => {
    vi.stubGlobal("fetch", answer(true));
    expect(await fileAllowed("acme", "a.example", 9)).toBe(true);
    expect(await fileAllowed("acme", "a.example", 9)).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toEqual({ url: "https://p.example.test/rest/v1/rpc/bf_fn_file_allowed", body: { p_product_code: "acme", p_host: "a.example", p_tenant_id: 9 }, apikey: "secret" });
  });
  it("remembers a refusal too, per host, id and product", async () => {
    vi.stubGlobal("fetch", answer(false));
    expect(await fileAllowed("acme", "a.example", 7)).toBe(false);
    expect(await fileAllowed("acme", "a.example", 7)).toBe(false);
    expect(await fileAllowed("acme", "b.example", 7)).toBe(false);
    expect(await fileAllowed("acme", "a.example", 8)).toBe(false);
    expect(await fileAllowed("other", "a.example", 7)).toBe(false);
    expect(calls).toHaveLength(4);
  });
  it("only an explicit success is a yes", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ is_success: "true" }))));
    expect(await fileAllowed("acme", "a.example", 1)).toBe(false);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({}))));
    expect(await fileAllowed("acme", "a.example", 2)).toBe(false);
  });
  it("expires after a minute", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", answer(true));
    await fileAllowed("acme", "a.example", 9);
    vi.advanceTimersByTime(60_001);
    await fileAllowed("acme", "a.example", 9);
    expect(calls).toHaveLength(2);
  });
  it("throws on a failed call or missing environment and remembers nothing", async () => {
    vi.stubGlobal("fetch", answer(true, 500));
    await expect(fileAllowed("acme", "a.example", 9)).rejects.toThrow("HTTP 500");
    vi.stubGlobal("fetch", answer(true));
    expect(await fileAllowed("acme", "a.example", 9)).toBe(true);
    clearAllowedCache();
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    await expect(fileAllowed("acme", "a.example", 9)).rejects.toThrow("SUPABASE_SECRET_KEY");
  });
});
