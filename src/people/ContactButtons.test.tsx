import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactButtons } from "./ContactButtons";

const html = (phone: string | null, words = false) => renderToStaticMarkup(<ContactButtons name="Asha" phone={phone} words={words} />);

describe("ContactButtons", () => {
  it("calls and opens WhatsApp with the country code, each named for the person", () => {
    const out = html("9800000000");
    expect(out).toContain('href="tel:+919800000000"');
    expect(out).toContain('href="https://wa.me/919800000000"');
    expect(out).toContain('aria-label="Call Asha"');
    expect(out).toContain('aria-label="WhatsApp Asha"');
  });
  it("says the words on the person's own page", () => {
    expect(html("9800000000", true)).toMatch(/Call<\/a>.*WhatsApp<\/a>/);
  });
  it("draws nothing without a mobile number", () => {
    expect(html(null)).toBe("");
    expect(html("")).toBe("");
    expect(html("12345")).toBe("");
    expect(html("98000000000")).toBe("");
  });
});
