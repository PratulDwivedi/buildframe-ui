import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { turnstileMessage, verifyTurnstile } from "../src/tenant-site/turnstile";

describe("turnstileMessage", () => {
  it("says what to do for each code", () => {
    expect(turnstileMessage(["missing-input-response"])).toMatch(/Complete the check/);
    expect(turnstileMessage(["timeout-or-duplicate"])).toMatch(/expired/);
    expect(turnstileMessage(["invalid-input-response"])).toMatch(/could not be verified/);
    expect(turnstileMessage(["internal-error"])).toMatch(/Try again/);
  });
});

describe("verifyTurnstile", () => {
  const env = { ...process.env };
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => {
    process.env = { ...env };
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("fails closed in production when the secret is missing, with the caller's words", async () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.TURNSTILE_SECRET_KEY;
    expect(await verifyTurnstile({ token: "x", unavailableMessage: "Enquiries are paused" })).toEqual({ ok: false, reason: "Enquiries are paused", codes: ["not-configured"] });
    const dflt = await verifyTurnstile({ token: "x" });
    expect(dflt).toMatchObject({ ok: false, codes: ["not-configured"] });
    expect(dflt.ok === false && dflt.reason).toBeTruthy();
  });
  it("passes locally without a secret, with a warning", async () => {
    vi.stubEnv("NODE_ENV", "development");
    delete process.env.TURNSTILE_SECRET_KEY;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await verifyTurnstile({ token: null })).toEqual({ ok: true, skipped: true });
    expect(warn).toHaveBeenCalled();
  });
  it("refuses a missing token when a secret is set, without calling Cloudflare", async () => {
    process.env.TURNSTILE_SECRET_KEY = "s";
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await verifyTurnstile({ token: null })).toMatchObject({ ok: false, codes: ["missing-input-response"] });
    expect(f).not.toHaveBeenCalled();
  });
  it("accepts a token Cloudflare approves, sends the address, and refuses one it does not", async () => {
    process.env.TURNSTILE_SECRET_KEY = "s";
    const f = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ success: false, "error-codes": ["invalid-input-response"] }) });
    vi.stubGlobal("fetch", f);
    expect(await verifyTurnstile({ token: "t", ip: "203.0.113.7" })).toEqual({ ok: true });
    expect((f.mock.calls[0][1].body as URLSearchParams).get("remoteip")).toBe("203.0.113.7");
    expect(await verifyTurnstile({ token: "t" })).toMatchObject({ ok: false, codes: ["invalid-input-response"] });
    expect((f.mock.calls[1][1].body as URLSearchParams).has("remoteip")).toBe(false);
  });
  it("refuses when Cloudflare cannot be reached or answers an error status", async () => {
    process.env.TURNSTILE_SECRET_KEY = "s";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    expect(await verifyTurnstile({ token: "t" })).toMatchObject({ ok: false });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    expect(await verifyTurnstile({ token: "t" })).toMatchObject({ ok: false, codes: ["http-503"] });
  });
});
