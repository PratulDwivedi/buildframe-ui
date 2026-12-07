import { describe, expect, it } from "vitest";
import { lookupHost } from "../src/tenant-site/host";
import { isTenantLabel, tenantHeaderList, type TenantSiteIdentity } from "../src/tenant-site/identity";

const id = { hostSuffix: ".acme.example.test" };

describe("lookupHost", () => {
  it("passes a real host through, lower-cased, without port or trailing dot", () => {
    expect(lookupHost("Demo.Acme.Example.Test:443", undefined, id)).toEqual({ lookup: "demo.acme.example.test", isDev: false });
    expect(lookupHost("www.cabs.example.", undefined, id)).toEqual({ lookup: "www.cabs.example", isDev: false });
  });
  it("reads <code>.localhost as the free host of that tenant code", () => {
    expect(lookupHost("demo.localhost:3090", undefined, id)).toEqual({ lookup: "demo.acme.example.test", isDev: true });
    expect(lookupHost("DEMO.LOCALHOST", undefined, id)).toEqual({ lookup: "demo.acme.example.test", isDev: true });
  });
  it("opens the dev tenant on bare localhost and 127.0.0.1", () => {
    expect(lookupHost("localhost:3090", " Demo ", id)).toEqual({ lookup: "demo.acme.example.test", isDev: true });
    expect(lookupHost("127.0.0.1:3090", "demo", id)).toEqual({ lookup: "demo.acme.example.test", isDev: true });
  });
  it("has nothing to look up on bare localhost without a dev tenant, or for a bad code", () => {
    expect(lookupHost("localhost:3090", undefined, id)).toEqual({ lookup: null, isDev: true });
    expect(lookupHost("localhost", "not a code", id)).toEqual({ lookup: null, isDev: true });
    expect(lookupHost("a.b.localhost", undefined, id)).toEqual({ lookup: null, isDev: true });
    expect(lookupHost("-x.localhost", undefined, id)).toEqual({ lookup: null, isDev: true });
    expect(lookupHost("x y.localhost", undefined, id)).toEqual({ lookup: null, isDev: true });
  });
  it("has nothing to look up for an empty host", () => {
    expect(lookupHost("", undefined, id)).toEqual({ lookup: null, isDev: false });
    expect(lookupHost("   ", undefined, id)).toEqual({ lookup: null, isDev: false });
  });
  it("uses the suffix it is given", () => {
    expect(lookupHost("x.localhost", undefined, { hostSuffix: ".other.example.test" }).lookup).toBe("x.other.example.test");
  });
});

describe("identity helpers", () => {
  it("accepts one DNS label and refuses the rest", () => {
    for (const ok of ["a", "demo", "demo-1", "a".repeat(63)]) expect(isTenantLabel(ok)).toBe(true);
    for (const bad of ["", "-a", "a-", "A", "a.b", "a b", "a_b", "a".repeat(64)]) expect(isTenantLabel(bad)).toBe(false);
  });
  it("lists the four header names", () => {
    const i: TenantSiteIdentity = { productCode: "acme", hostSuffix: ".acme.example.test", devTenantEnv: "ACME_DEV_TENANT", googleCookie: "ac_google", headers: { key: "x-a-key", primaryHost: "x-a-primary", host: "x-a-host", tenant: "x-a-tenant" } };
    expect(tenantHeaderList(i)).toEqual(["x-a-key", "x-a-primary", "x-a-host", "x-a-tenant"]);
  });
});
