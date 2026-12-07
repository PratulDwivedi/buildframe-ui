import { describe, expect, it } from "vitest";
import { GREETING_MAX, greetingError, whatsappUrl } from "../src/lib/whatsapp";

describe("whatsappUrl", () => {
  it("builds the chat address for a 10 digit mobile number with the greeting encoded", () => {
    expect(whatsappUrl("9876543210", "Hello, I saw your site")).toBe("https://wa.me/919876543210?text=Hello%2C%20I%20saw%20your%20site");
  });
  it("leaves the text out when there is no greeting", () => {
    expect(whatsappUrl("9876543210", "")).toBe("https://wa.me/919876543210");
    expect(whatsappUrl("9876543210", "   ")).toBe("https://wa.me/919876543210");
  });
  it("refuses anything that is not a 10 digit Indian mobile number", () => {
    for (const bad of ["", "12345", "5876543210", "+919876543210", "98765 43210", "9876543210; drop", "../x", "9876543210\n"]) expect(whatsappUrl(bad, "hi")).toBeNull();
  });
  it("cannot be tricked by the greeting: it is encoded", () => {
    const url = whatsappUrl("9876543210", "a&b=c#d?e/f")!;
    expect(url).toBe("https://wa.me/919876543210?text=a%26b%3Dc%23d%3Fe%2Ff");
    expect(new URL(url).searchParams.get("text")).toBe("a&b=c#d?e/f");
  });
});

describe("greetingError", () => {
  it("accepts up to the limit and refuses more, or angle brackets", () => {
    expect(GREETING_MAX).toBe(120);
    expect(greetingError("")).toBeNull();
    expect(greetingError("a".repeat(120))).toBeNull();
    expect(greetingError("a".repeat(121))).toMatch(/120/);
    expect(greetingError("<b>hi</b>")).toBeTruthy();
  });
});
