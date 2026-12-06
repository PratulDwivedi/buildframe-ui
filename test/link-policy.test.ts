import vectors from "../src/site/link-vectors.json";
import { cleanFooter, cleanLinks, footerErrors, hrefError, menuErrors, socialUrlError, WA_TEXT_MAX, type FooterValue } from "../src/site/links";
import { DEFAULT_LINK_POLICY, linkPolicy, linkProps } from "../src/site/link-policy";

const business = linkPolicy({ businessContact: true });

describe("the shared vectors, against both policies", () => {
  it.each(vectors.default.accept)("default accepts %j", (h) => expect(linkPolicy().hrefError(h)).toBeNull());
  it.each(vectors.default.refuse)("default refuses %j", (h) => expect(linkPolicy().hrefError(h)).toBeTruthy());
  it.each(vectors.businessContact.accept)("business contact accepts %j", (h) => expect(business.hrefError(h)).toBeNull());
  it.each(vectors.businessContact.refuse)("business contact refuses %j", (h) => expect(business.hrefError(h)).toBeTruthy());
});

describe("the default policy is today's behaviour", () => {
  it("businessContact is off, and the plain exports follow the default vectors on their own", () => {
    expect(DEFAULT_LINK_POLICY.businessContact).toBe(false);
    expect(linkPolicy().businessContact).toBe(false);
    expect(linkPolicy({}).businessContact).toBe(false);
    for (const h of vectors.default.accept) expect(hrefError(h)).toBeNull();
    for (const h of vectors.default.refuse) expect(hrefError(h)).toBeTruthy();
  });
  it("only the boolean true turns business contact on (a stray argument never does)", () => {
    const tel = "tel:+911234567890";
    expect(["/a", tel].map(hrefError)[1]).toBeTruthy();
    expect(hrefError(tel, "yes")).toBeTruthy();
    expect(hrefError(tel, 1)).toBeTruthy();
    expect(hrefError(tel, [])).toBeTruthy();
    expect(hrefError(tel, true)).toBeNull();
    expect(cleanLinks([{ label: "Call", href: tel }], 12, "yes" as unknown as boolean)).toEqual([]);
    expect(["/a", tel].map((x) => cleanLinks([{ label: "x", href: x }]).length)).toEqual([1, 0]);
    expect(linkPolicy({ businessContact: "yes" as unknown as boolean }).businessContact).toBe(false);
  });
  it("exports the text limit it enforces", () => {
    expect(WA_TEXT_MAX).toBe(300);
    expect(business.hrefError("https://wa.me/919876543210?text=" + "a".repeat(WA_TEXT_MAX))).toBeNull();
    expect(business.hrefError("https://wa.me/919876543210?text=" + "a".repeat(WA_TEXT_MAX + 1))).toBeTruthy();
  });
  it("words its refusal as before, and tells a business-contact product what IS allowed", () => {
    expect(linkPolicy().hrefError("tel:+911234567890")).toMatch(/Phone links are not allowed/);
    expect(linkPolicy().hrefError("https://wa.me/919876543210")).toMatch(/WhatsApp links carry a phone number/);
    expect(business.hrefError("tel:12")).toMatch(/tel:\+91/);
    expect(business.hrefError("https://wa.me/message/X")).toMatch(/wa\.me/);
  });
});

describe("every check of a bound policy agrees with its hrefError (no half-applied policy)", () => {
  const withCall = (): FooterValue => ({
    about: "A cab service",
    closing: "",
    groups: [{ title: "Contact", links: [{ label: "Call us", href: "tel:+911234567890" }, { label: "WhatsApp", href: "https://wa.me/919876543210?text=Hello" }, { label: "Routes", href: "/routes" }] }],
    social: [{ network: "instagram", url: "https://instagram.com/acme" }],
  });
  const menu = [{ label: "Call", href: "tel:+911234567890" }, { label: "Routes", href: "/routes" }];

  it("business contact: errors are empty and the stored value survives the draw-time clean", () => {
    expect(business.menuErrors(menu)).toEqual({});
    expect(business.footerErrors(withCall())).toEqual({});
    expect(business.cleanLinks(menu)).toEqual(menu);
    expect(business.cleanFooter(withCall())).toEqual(withCall());
  });
  it("default: the same value is refused by the form checks AND stripped by the draw-time clean", () => {
    const p = linkPolicy();
    expect(Object.keys(p.menuErrors(menu))).toEqual(["link:0:href"]);
    expect(Object.keys(p.footerErrors(withCall())).sort()).toEqual(["group:0:link:0:href", "group:0:link:1:href"]);
    expect(p.cleanLinks(menu)).toEqual([{ label: "Routes", href: "/routes" }]);
    expect(p.cleanFooter(withCall()).groups[0]!.links).toEqual([{ label: "Routes", href: "/routes" }]);
  });
  it("the plain exports stay the default policy", () => {
    expect(Object.keys(menuErrors(menu))).toEqual(["link:0:href"]);
    expect(Object.keys(footerErrors(withCall()))).toHaveLength(2);
    expect(cleanLinks(menu)).toHaveLength(1);
    expect(cleanFooter(withCall()).groups[0]!.links).toHaveLength(1);
  });
  it("business contact still applies every other limit", () => {
    const seven = Array.from({ length: 7 }, (_, i) => ({ label: `L${i}`, href: `tel:+9112345678${i}0` }));
    expect(business.menuErrors(seven).links).toBeTruthy();
    expect(business.menuErrors([{ label: "", href: "tel:+911234567890" }])["link:0:label"]).toBeTruthy();
    expect(business.menuErrors([{ label: "<b>", href: "tel:+911234567890" }])["link:0:label"]).toBeTruthy();
    expect(business.cleanLinks([{ label: "x".repeat(41), href: "tel:+911234567890" }, "junk", null, { label: "Call" }])).toEqual([]);
  });
});

describe("a social network is never a phone or WhatsApp address, under any policy", () => {
  it.each(vectors.social.refuse_for_every_policy)("refuses %j on every network", (u) => {
    for (const n of ["instagram", "facebook", "x", "youtube", "linkedin"]) expect(socialUrlError(n, u)).toBeTruthy();
  });
  it("business contact does not add WhatsApp to the social networks", () => {
    expect(business.footerErrors({ about: "", closing: "", groups: [], social: [{ network: "facebook", url: "https://wa.me/919876543210" }] })["social:0"]).toBeTruthy();
    expect(business.cleanFooter({ social: [{ network: "facebook", url: "https://wa.me/919876543210" }] }).social).toEqual([]);
  });
});

describe("linkProps: a link that leaves the site opens safely", () => {
  it("adds noopener noreferrer to an https address that opens a new tab, and nothing to the rest", () => {
    expect(linkProps("https://www.example.com/x")).toEqual({ target: "_blank", rel: "noopener noreferrer" });
    expect(linkProps("https://wa.me/919876543210")).toEqual({ target: "_blank", rel: "noopener noreferrer" });
    expect(linkProps("/about")).toEqual({});
    expect(linkProps("tel:+911234567890")).toEqual({});
    expect(linkProps("mailto:hello@example.com")).toEqual({});
  });
});
