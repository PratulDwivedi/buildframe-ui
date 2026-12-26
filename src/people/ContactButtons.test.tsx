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
  it("takes a number as a customer types it, from any country with its code", () => {
    expect(html("+91 98000 00000")).toContain('href="tel:+919800000000"');
    expect(html("098000-00000")).toContain('href="https://wa.me/919800000000"');
    expect(html("+44 7700 900123")).toContain('href="https://wa.me/447700900123"');
    expect(html("7700 900 1234 5")).toBe("");
  });
  it("offers only a call for a landline", () => {
    expect(html("0512-2551074")).toContain('href="tel:05122551074"');
    expect(html("0512-2551074")).not.toContain("wa.me");
  });
  it("draws nothing without a mobile number", () => {
    expect(html(null)).toBe("");
    expect(html("")).toBe("");
    expect(html("12345")).toBe("");
    expect(html("98000000000")).toBe("");
  });
});
