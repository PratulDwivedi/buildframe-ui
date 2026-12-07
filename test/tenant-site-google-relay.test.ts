import { describe, expect, it } from "vitest";
import { googleRelay } from "../src/tenant-site/google-relay";

const r = googleRelay({ hostSuffix: ".acme.example.test" });

describe("the one Google return address", () => {
  it("is the login host in production, for any tenant host", () => {
    expect(r.RELAY_HOST).toBe("login.acme.example.test");
    expect(r.relayOrigin("homes.example.test")).toBe("https://login.acme.example.test");
    expect(r.relayOrigin("demo.acme.example.test")).toBe("https://login.acme.example.test");
  });
  it("stays on localhost in development, with the port", () => {
    expect(r.relayOrigin("demo.localhost:3090")).toBe("http://localhost:3090");
    expect(r.relayOrigin("localhost:3090")).toBe("http://localhost:3090");
    expect(r.relayOrigin("127.0.0.1:3090")).toBe("http://localhost:3090");
    expect(r.relayOrigin("localhost")).toBe("http://localhost");
  });
  it("is only that path on that host", () => {
    expect(r.RELAY_PATH).toBe("/auth/google/callback");
    expect(r.isGoogleRelay("login.acme.example.test", r.RELAY_PATH)).toBe(true);
    expect(r.isGoogleRelay("LOGIN.acme.example.test", r.RELAY_PATH)).toBe(true);
    expect(r.isGoogleRelay("localhost:3090", r.RELAY_PATH)).toBe(true);
    expect(r.isGoogleRelay("demo.acme.example.test", r.RELAY_PATH)).toBe(false);
    expect(r.isGoogleRelay("login.acme.example.test", "/admin")).toBe(false);
    expect(r.isGoogleRelay("login.acme.example.test", "/auth/google/callback/x")).toBe(false);
    expect(r.isGoogleRelay("login.acme.example.test.evil.example", r.RELAY_PATH)).toBe(false);
    expect(r.isGoogleRelay("evil-login.acme.example.test", r.RELAY_PATH)).toBe(false);
    expect(r.isGoogleRelay("localhost.evil.example", r.RELAY_PATH)).toBe(false);
  });
  it("tells local hosts apart and picks the sign-in host", () => {
    for (const h of ["localhost", "localhost:3090", "a.localhost:3", "127.0.0.1:3090"]) expect(r.isLocalHost(h), h).toBe(true);
    for (const h of ["localhost.evil.example", "evil.example", "127.0.0.1.evil.example", "a.localhostx"]) expect(r.isLocalHost(h), h).toBe(false);
    expect(r.signInHost("Old.Example.test", "Homes.Example.test")).toBe("homes.example.test");
    expect(r.signInHost("demo.localhost:3090", "homes.example.test")).toBe("demo.localhost:3090");
  });
});
