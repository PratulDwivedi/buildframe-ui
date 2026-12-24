import { describe, expect, it, vi } from "vitest";
import { clipText, createShareImageRoute, pageMetadata, shareImageUrl } from "../src/tenant-site/share-card";

describe("clipText", () => {
  it("makes one line and cuts a long one at a word", () => {
    expect(clipText(" One\n two ")).toBe("One two");
    expect(clipText(null)).toBe("");
    const cut = clipText("word, ".repeat(60));
    expect(cut.length).toBeLessThanOrEqual(155);
    expect(cut).toMatch(/word\.\.\.$/);
  });
});

describe("pageMetadata", () => {
  it("gives a page its own card, with the share picture of an uploaded one", () => {
    const m = pageMetadata({ siteName: "Acme Cabs", title: "Pune to Goa taxi", description: "Fares", path: "/routes/pune-goa", image: "/files/1/fleet/a.webp" });
    expect(m).toMatchObject({ title: "Pune to Goa taxi", description: "Fares", alternates: { canonical: "/routes/pune-goa" }, twitter: { card: "summary_large_image" } });
    expect(m.openGraph).toMatchObject({ siteName: "Acme Cabs", title: "Pune to Goa taxi", url: "/routes/pune-goa", images: [{ url: "/share/1/fleet/a.webp.jpg", width: 1200, height: 630 }] });
  });

  it("promises no picture when there is none, and can skip the title template", () => {
    const m = pageMetadata({ siteName: "Acme Cabs", title: "Acme Cabs | Taxi in Pune", wholeTitle: true, path: "/" });
    expect(m.title).toEqual({ absolute: "Acme Cabs | Taxi in Pune" });
    expect(m.openGraph).not.toHaveProperty("images");
    expect(m.twitter).toEqual({ card: "summary" });
    expect(shareImageUrl("https://example.com/a.png")).toBe("https://example.com/a.png");
  });
});

describe("createShareImageRoute", () => {
  const ask = (path: string[], files: ReturnType<typeof vi.fn>, toJpeg = async () => new Uint8Array([1, 2])) =>
    createShareImageRoute(files as never, toJpeg)(new Request("https://acme.example/share/x", { headers: { host: "acme.example", range: "bytes=0-1" } }), { params: Promise.resolve({ path }) });

  it("asks the files route for the same picture as the same host, and answers a JPEG", async () => {
    const files = vi.fn(async (_req: Request, _ctx: { params: Promise<{ path: string[] }> }) => new Response("x", { headers: { "Cache-Control": "public, max-age=9" } }));
    const res = await ask(["1", "fleet", "a.webp.jpg"], files);
    expect([res.status, res.headers.get("content-type"), res.headers.get("cache-control")]).toEqual([200, "image/jpeg", "public, max-age=9"]);
    const [req, ctx] = files.mock.calls[0]!;
    expect((await ctx.params).path).toEqual(["1", "fleet", "a.webp"]);
    expect([req.headers.get("host"), req.headers.get("range")]).toEqual(["acme.example", null]);
  });

  it("passes on a refusal, and a file that is not a picture is not found", async () => {
    expect((await ask(["2", "fleet", "a.webp.jpg"], vi.fn(async () => new Response("no", { status: 404 })))).status).toBe(404);
    const files = vi.fn();
    expect((await ask(["1", "fleet", "a.pdf.jpg"], files)).status).toBe(404);
    expect(files).not.toHaveBeenCalled();
    expect((await ask(["1", "fleet", "a.webp.jpg"], vi.fn(async () => new Response("x")), async () => { throw new Error("bad"); })).status).toBe(404);
  });
});
