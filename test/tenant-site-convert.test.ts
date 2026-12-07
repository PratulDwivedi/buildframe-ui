import { describe, expect, it, vi } from "vitest";
import { makeFileUrls } from "../src/files/address";
import { createOwnFileAddresses, withOwnFileAddresses } from "../src/tenant-site/convert";

const f = makeFileUrls({ supabaseUrl: "https://abc.example.test", product: "acme" });
const own = (name: string, id = 9) => `https://abc.example.test/storage/v1/object/public/bf-public/${id}/acme/${name}`;
const run = <T,>(v: T) => withOwnFileAddresses(v, f);

describe("withOwnFileAddresses", () => {
  it("converts addresses at any depth and keeps the rest as it is", () => {
    const input = { code: "P-1", price: 100, live: true, none: null, logo_url: own("logo.png"), media: [{ url: own("a.webp"), caption: "Front" }, { url: "https://tour.example/x" }], data: { brand: { home: own("home.jpg", 0) } } };
    expect(run(input)).toEqual({ code: "P-1", price: 100, live: true, none: null, logo_url: "/files/9/acme/logo.png", media: [{ url: "/files/9/acme/a.webp", caption: "Front" }, { url: "https://tour.example/x" }], data: { brand: { home: "/files/0/acme/home.jpg" } } });
  });
  it("rewrites pictures and links inside stored page text", () => {
    const html = `<p><img src="${own("a.webp")}"><a href="${own("rules.pdf")}">Rules</a></p>`;
    expect(run({ body_html: html }).body_html).toBe('<p><img src="/files/9/acme/a.webp"><a href="/files/9/acme/rules.pdf">Rules</a></p>');
  });
  it("does not change the input and leaves other addresses alone", () => {
    const input = { a: own("a.webp"), b: "https://other.example/storage/v1/object/public/bf-public/9/acme/a.webp", c: own("a.svg"), d: "plain text with bf-public in it" };
    const copy = JSON.parse(JSON.stringify(input));
    const out = run(input);
    expect(input).toEqual(copy);
    expect(out.a).toBe("/files/9/acme/a.webp");
    expect(out.b).toBe(input.b);
    expect(out.d).toBe(input.d);
  });
});

describe("createOwnFileAddresses", () => {
  it("builds the address maker on first use from the environment, for its own product", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.example.test");
    const convert = createOwnFileAddresses("acme");
    expect(convert({ u: own("x.png") })).toEqual({ u: "/files/9/acme/x.png" });
    vi.unstubAllEnvs();
  });
});
