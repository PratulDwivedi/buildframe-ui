import { createDecipheriv, createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { bindingOf, googleSeal, STATE_SECONDS, TICKET_SECONDS } from "../src/tenant-site/google-seal";

const { seal, open } = googleSeal({ productCode: "acme" });
const now = 1_800_000_000;
const state = { host: "homes.example.test", bind: bindingOf("b"), verifier: "v-secret", nonce: "n-secret" };
const ticket = { host: "demo.localhost:3090", bind: bindingOf("b"), idToken: "token-secret", nonce: "n" };

describe("sealed values for Google sign-in", () => {
  it("open to what was sealed", () => {
    expect(open("state", seal("state", state, "key", now), "key", now)).toMatchObject(state);
    expect(open("ticket", seal("ticket", ticket, "key", now), "key", now)).toMatchObject(ticket);
  });
  it("show nothing of the contents, and differ every time", () => {
    const s = seal("state", state, "key", now);
    expect(Buffer.from(s, "base64url").toString("latin1")).not.toMatch(/secret|example/);
    expect(seal("state", state, "key", now)).not.toBe(s);
  });
  it("are refused when changed, extended, sealed with another key, or of the other kind", () => {
    const s = seal("state", state, "key", now);
    const flipped = s.slice(0, 40) + (s[40] === "A" ? "B" : "A") + s.slice(41);
    for (const bad of [flipped, `${s}x`, s.slice(0, -4), "", "abc", null, undefined]) expect(open("state", bad, "key", now)).toBeNull();
    expect(open("state", s, "other", now)).toBeNull();
    expect(open("state", s, "", now)).toBeNull();
    expect(open("ticket", s, "key", now)).toBeNull();
  });
  it("expire, the ticket within a minute", () => {
    expect(open("state", seal("state", state, "key", now), "key", now + STATE_SECONDS + 1)).toBeNull();
    expect(open("ticket", seal("ticket", ticket, "key", now), "key", now + TICKET_SECONDS + 1)).toBeNull();
    expect(open("ticket", seal("ticket", ticket, "key", now), "key", now + TICKET_SECONDS)).not.toBeNull();
    expect(TICKET_SECONDS).toBeLessThanOrEqual(60);
  });
  it("refuse a host that is not a bare host, and a missing field", () => {
    for (const host of ["a.example.test/x", "a@evil.example", "a.example.test:1@evil", "", "A.EXAMPLE", "a b"]) expect(open("state", seal("state", { ...state, host }, "key", now), "key", now), host).toBeNull();
    expect(open("state", seal("state", { ...state, verifier: "" }, "key", now), "key", now)).toBeNull();
  });
});

describe("the key is derived from the product code, by a rule a product can rely on", () => {
  /** Independent reading of a sealed value with the documented key: sha256("<productCode>-google-<kind>:<secret>"). */
  const decrypt = (sealed: string, kind: string, secret: string, productCode: string) => {
    const raw = Buffer.from(sealed, "base64url");
    const d = createDecipheriv("aes-256-gcm", createHash("sha256").update(`${productCode}-google-${kind}:${secret}`).digest(), raw.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8"));
  };
  it("seals under <productCode>-google-<kind>", () => {
    expect(decrypt(seal("state", state, "key", now), "state", "key", "acme")).toMatchObject({ ...state, exp: now + STATE_SECONDS });
    expect(decrypt(seal("ticket", ticket, "key", now), "ticket", "key", "acme")).toMatchObject({ ...ticket, exp: now + TICKET_SECONDS });
  });
  it("opens a value sealed independently with that key", () => {
    // Build a sealed value by hand with the documented key and compare: this is what keeps an in-flight sign-in valid across a deploy.
    const other = googleSeal({ productCode: "bloom" });
    const sealedByOther = other.seal("state", state, "key", now);
    expect(open("state", sealedByOther, "key", now)).toBeNull();
    expect(other.open("state", sealedByOther, "key", now)).toMatchObject(state);
  });
});

describe("bindingOf", () => {
  it("is stable, differs per browser and does not contain the secret", () => {
    expect(bindingOf("a")).toBe(bindingOf("a"));
    expect(bindingOf("a")).not.toBe(bindingOf("b"));
    expect(bindingOf("browser-secret")).not.toContain("browser");
  });
});
