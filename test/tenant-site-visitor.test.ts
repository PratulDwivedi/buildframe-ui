import { describe, expect, it } from "vitest";
import { clientIp, visitorKey } from "../src/tenant-site/visitor";

describe("visitorKey", () => {
  it("is stable for one visitor, differs between visitors and never contains the address", () => {
    expect(visitorKey("203.0.113.7")).toBe(visitorKey("203.0.113.7"));
    expect(visitorKey("203.0.113.7")).not.toBe(visitorKey("203.0.113.8"));
    expect(visitorKey("203.0.113.7")).not.toContain("203");
    expect(visitorKey("203.0.113.7")).toMatch(/^[0-9a-f]{16}$/);
    expect(visitorKey(null)).toBe("unknown");
  });
});

describe("clientIp", () => {
  it("reads the first address of the forwarded list", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });
  it("falls back to the real ip header, then null", () => {
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIp(new Headers({ "x-forwarded-for": " ", "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIp(new Headers())).toBeNull();
  });
});
