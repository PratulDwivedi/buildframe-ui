import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFilesRoute } from "../src/tenant-site/files-route";
import { lookupHost } from "../src/tenant-site/host";
import type { TenantSiteIdentity } from "../src/tenant-site/identity";

const id: TenantSiteIdentity = { productCode: "acme", hostSuffix: ".acme.example.test", devTenantEnv: "ACME_DEV_TENANT", googleCookie: "ac_google", headers: { key: "k", primaryHost: "p", host: "h", tenant: "t" } };
const m = { allowed: true, throws: false, asked: [] as unknown[][] };
const GET = createFilesRoute({
  id,
  lookupHost: (raw, dev) => lookupHost(raw, dev, id),
  fileAllowed: async (...a) => {
    m.asked.push(a);
    if (m.throws) throw new Error("down");
    return m.allowed;
  },
});

const upstream = vi.fn();
const call = (path: string[], host = "a.example", headers: Record<string, string> = {}) =>
  GET(new Request(`https://${host}/files/${path.join("/")}`, { headers: { host, ...headers } }), { params: Promise.resolve({ path }) });
const rangeSent = () => (upstream.mock.calls[0][1] as { headers: Record<string, string> }).headers;

beforeEach(() => {
  m.allowed = true;
  m.throws = false;
  m.asked = [];
  upstream.mockReset();
  upstream.mockResolvedValue(new Response("IMG", { status: 200, headers: { "content-type": "image/webp", "content-length": "3" } }));
  vi.stubGlobal("fetch", upstream);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.example.test");
  vi.stubEnv("ACME_DEV_TENANT", "");
});

describe("createFilesRoute GET", () => {
  it("serves a file of the host's tenant from the public bucket with the safe headers", async () => {
    const r = await call(["9", "acme", "a.webp"]);
    expect(r.status).toBe(200);
    expect(await r.text()).toBe("IMG");
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
    expect(r.headers.get("content-security-policy")).toContain("sandbox");
    expect(r.headers.get("cache-control")).toContain("max-age=2592000");
    expect(upstream.mock.calls[0][0]).toBe("https://x.example.test/storage/v1/object/public/bf-public/9/acme/a.webp");
    expect(m.asked[0]).toEqual(["acme", "a.example", 9]);
  });
  it("gives the same plain 404 for another tenant, a bad path, a bad type and a missing file, and never touches storage for the first three", async () => {
    m.allowed = false;
    const denied = await call(["9", "acme", "a.webp"]);
    expect(denied.status).toBe(404);
    expect(denied.headers.get("x-robots-tag")).toBe("noindex");
    expect(upstream).not.toHaveBeenCalled();
    m.allowed = true;
    const bad = [["9", "acme", "a.svg"], ["9", "acme", ".."], ["9", "acme", "..%2Fa.webp"], ["9", "acme", "%2e%2e"], ["9", "acme", "a.webp/"], ["x", "acme", "a.webp"], ["09", "acme", "a.webp"], ["-1", "acme", "a.webp"], ["9", "ecomm", "a.webp"], ["9", "acme"], ["9", "acme", "a.webp", "x"], []];
    for (const p of bad) {
      const r = await call(p);
      expect(r.status, p.join("/")).toBe(404);
      expect(await r.text()).toBe(await denied.clone().text());
    }
    expect(upstream).not.toHaveBeenCalled();
    upstream.mockResolvedValue(new Response("no", { status: 404 }));
    const gone = await call(["9", "acme", "gone.webp"]);
    expect(gone.status).toBe(404);
    expect(gone.headers.get("cache-control")).toBe("no-store");
  });
  it("asks the platform about the HOST's address, so a tenant id in the path cannot choose the tenant", async () => {
    await call(["5", "acme", "a.webp"], "tenant-b.example");
    expect(m.asked[0]).toEqual(["acme", "tenant-b.example", 5]);
    m.allowed = false;
    expect((await call(["6", "acme", "a.webp"], "tenant-b.example")).status).toBe(404);
  });
  it("refuses an empty host and never asks the platform about it", async () => {
    const r2 = await call(["9", "acme", "a.webp"], "");
    expect(r2.status).toBe(404);
    expect(m.asked.some((a) => a[1] === "")).toBe(false);
  });
  it("refuses a file whose stored content type does not match its extension", async () => {
    upstream.mockResolvedValue(new Response("<svg/>", { status: 200, headers: { "content-type": "image/svg+xml" } }));
    expect((await call(["9", "acme", "a.webp"])).status).toBe(404);
  });
  it("serves a document as a download", async () => {
    upstream.mockResolvedValue(new Response("x", { status: 200, headers: { "content-type": "text/html" } }));
    const r = await call(["9", "acme", "notes.docx"]);
    expect(r.headers.get("content-type")).toBe("application/octet-stream");
    expect(r.headers.get("content-disposition")).toContain("attachment");
  });
  it("passes one simple range and returns 206", async () => {
    upstream.mockResolvedValue(new Response("IM", { status: 206, headers: { "content-type": "image/webp", "content-range": "bytes 0-1/3" } }));
    const r = await call(["9", "acme", "a.webp"], "a.example", { range: "bytes=0-1" });
    expect(r.status).toBe(206);
    expect(r.headers.get("content-range")).toBe("bytes 0-1/3");
    expect(rangeSent()).toEqual({ Range: "bytes=0-1" });
  });
  it("drops a range it does not understand", async () => {
    for (const bad of ["bytes=0-1,5-9", "bytes=-", "items=0-1", "bytes=a-b"]) {
      upstream.mockClear();
      await call(["9", "acme", "a.webp"], "a.example", { range: bad });
      expect(rangeSent(), bad).toEqual({});
    }
  });
  it("answers 503, not cached, when the tenant check is down, and never fetches", async () => {
    m.throws = true;
    const r = await call(["9", "acme", "a.webp"]);
    expect(r.status).toBe(503);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(upstream).not.toHaveBeenCalled();
  });
  it("answers 503, not cached, when storage cannot be reached (break pass: this used to be an uncaught 500)", async () => {
    upstream.mockRejectedValue(new Error("network"));
    const r = await call(["9", "acme", "a.webp"]);
    expect(r.status).toBe(503);
    expect(r.headers.get("cache-control")).toBe("no-store");
  });
  it("answers 503 without the storage address, and a non-answer from storage is an uncached 404, not a cached one", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect((await call(["9", "acme", "a.webp"])).status).toBe(503);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.example.test");
    upstream.mockResolvedValue(new Response("boom", { status: 500 }));
    const r = await call(["9", "acme", "a.webp"]);
    expect(r.status).toBe(404);
    expect(r.headers.get("cache-control")).toBe("no-store");
  });
  it("looks up the free address for a local tenant host, and the dev tenant on bare localhost", async () => {
    await call(["9", "acme", "a.webp"], "demo.localhost:3090");
    expect(m.asked[0]).toEqual(["acme", "demo.acme.example.test", 9]);
    vi.stubEnv("ACME_DEV_TENANT", "dev1");
    await call(["9", "acme", "a.webp"], "localhost:3090");
    expect(m.asked[1]).toEqual(["acme", "dev1.acme.example.test", 9]);
  });
});

describe("createFilesRoute with resize", () => {
  const resize = vi.fn(async (_p: ArrayBuffer, w: number) => ({ body: new TextEncoder().encode(w === 480 ? "S" : "LONGER"), type: "image/webp" }));
  const sized = createFilesRoute({ id, lookupHost: (raw, dev) => lookupHost(raw, dev, id), fileAllowed: async () => m.allowed, resize });
  const ask = (file: string, query: string, headers: Record<string, string> = {}) =>
    sized(new Request(`https://a.example/files/9/acme/${file}${query}`, { headers: { host: "a.example", ...headers } }), { params: Promise.resolve({ path: ["9", "acme", file] }) });
  beforeEach(() => void resize.mockClear());

  it("answers a smaller copy with the same safe headers, and never the whole file's length", async () => {
    const r = await ask("a.webp", "?w=480", { range: "bytes=0-1" });
    expect([r.status, await r.text(), r.headers.get("content-length"), rangeSent().Range]).toEqual([200, "S", null, undefined]);
    expect([r.headers.get("x-content-type-options"), r.headers.get("cache-control")]).toEqual(["nosniff", expect.stringContaining("max-age=2592000")]);
  });
  it("serves the file as uploaded for a width it does not make, a GIF, a copy that is larger, and a picture it cannot draw", async () => {
    expect(await (await ask("a.webp", "?w=481")).text()).toBe("IMG");
    expect(resize).not.toHaveBeenCalled();
    upstream.mockResolvedValue(new Response("IMG", { headers: { "content-type": "image/webp" } }));
    expect(await (await ask("a.webp", "?w=828")).text()).toBe("IMG");
    upstream.mockResolvedValue(new Response("IMG", { headers: { "content-type": "image/webp" } }));
    resize.mockRejectedValueOnce(new Error("bad"));
    expect(await (await ask("a.webp", "?w=480")).text()).toBe("IMG");
    resize.mockClear();
    upstream.mockResolvedValue(new Response("GIF", { headers: { "content-type": "image/gif" } }));
    expect(await (await ask("a.gif", "?w=480")).text()).toBe("GIF");
    expect(resize).not.toHaveBeenCalled();
  });
  it("still refuses another tenant's picture", async () => {
    m.allowed = false;
    expect((await ask("a.webp", "?w=480")).status).toBe(404);
    expect(upstream).not.toHaveBeenCalled();
  });
});
