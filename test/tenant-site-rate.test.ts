import { afterEach, describe, expect, it, vi } from "vitest";
import { underLimit } from "../src/tenant-site/rate";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const env = () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://p.example.test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "k");
};

describe("underLimit", () => {
  it("counts the call and answers whether it is under the limit", async () => {
    env();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    vi.stubGlobal("fetch", fetchMock);
    expect(await underLimit("k1", 5, 60)).toBe("ok");
    expect(fetchMock.mock.calls[0][0]).toBe("https://p.example.test/rest/v1/rpc/bf_fn_rate_check");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ p_key: "k1", p_limit: 5, p_window_seconds: 60 });
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: false }) });
    expect(await underLimit("k1", 5, 60)).toBe("over");
  });
  it("is unavailable, never ok, when it cannot be read; the caller decides open or closed", async () => {
    env();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await underLimit("k", 1, 1)).toBe("unavailable");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ success: true }) }));
    expect(await underLimit("k", 1, 1)).toBe("unavailable");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new Error("not json"); } }));
    expect(await underLimit("k", 1, 1)).toBe("unavailable");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    expect(await underLimit("k", 1, 1)).toBe("unavailable");
    vi.stubEnv("SUPABASE_SECRET_KEY", "k");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect(await underLimit("k", 1, 1)).toBe("unavailable");
  });
  it("sends the secret as the api key and never caches", async () => {
    env();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    vi.stubGlobal("fetch", fetchMock);
    await underLimit("k", 1, 1);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "POST", cache: "no-store", headers: { apikey: "k" } });
  });
});
