import { describe, expect, it } from "vitest";
import { linkPolicy } from "../src/site/link-policy";
import { newSection, readSections, sectionErrors, SECTION_LIMITS, type Section } from "../src/sections/model";

const sec = (type: string, fields: Record<string, unknown> = {}, extra: Partial<Section> = {}) => ({ id: "s1", type, fields, ...extra });

describe("readSections", () => {
  it("says null when there is no saved list, and [] for an empty one", () => {
    for (const raw of [undefined, null, "x", {}, 3]) expect(readSections(raw)).toBeNull();
    expect(readSections([])).toEqual([]);
  });

  it("drops unknown types and junk, keeps the product's own types with plain values only", () => {
    const raw = [null, 4, sec("nope"), sec("reviews", { count: 6, group: "tours", bad: { a: 1 } })];
    expect(readSections(raw)).toEqual([]);
    expect(readSections(raw, { types: ["reviews"] })).toEqual([{ id: "s1", type: "reviews", fields: { count: 6, group: "tours" } }]);
  });

  it("keeps only items with something to show, within the limit", () => {
    const items = [{ title: " A ", text: "t", icon: "nope" }, {}, ...Array.from({ length: 20 }, (_, i) => ({ title: `n${i}` }))];
    const [s] = readSections([sec("cards", { columns: 9, items })])!;
    const got = s!.fields.items as { title: string; icon?: string }[];
    expect(got).toHaveLength(SECTION_LIMITS.cards);
    expect(got[0]).toEqual({ title: "A", text: "t" });
    expect(s!.fields.columns).toBe(3);
  });

  it("never passes a script link, a phone link by default, angle brackets or a foreign picture scheme", () => {
    const read = (links?: ReturnType<typeof linkPolicy>) =>
      readSections(
        [sec("cards", { items: [{ title: "a<b", text: "ok", link: { label: "Go", href: "javascript:alert(1)" }, picture: { url: "data:x", alt: "" } }, { title: "Call", link: { label: "Call", href: "tel:+911234567890" } }] })],
        { links },
      )![0]!.fields.items as Record<string, unknown>[];
    expect(read()).toEqual([{ text: "ok" }, { title: "Call" }]);
    expect(read(linkPolicy({ businessContact: true }))[1]).toEqual({ title: "Call", link: { label: "Call", href: "tel:+911234567890" } });
  });

  it("caps the list, repairs ids so they are unique, and keeps only a safe anchor", () => {
    const many = Array.from({ length: 30 }, () => sec("text", { text: "x" }, { anchor: "A B" }));
    const got = readSections(many)!;
    expect(got).toHaveLength(SECTION_LIMITS.sections);
    expect(new Set(got.map((s) => s.id)).size).toBe(got.length);
    expect(got[0]!.anchor).toBeUndefined();
  });

  it("ends with different ids when a long one repeats", () => {
    const same = Array.from({ length: 20 }, () => sec("text", { text: "x" }, { id: "a".repeat(40) }));
    expect(new Set(readSections(same)!.map((s) => s.id)).size).toBe(20);
  });

  it("reads price cards: a price is a number of zero or more, points are trimmed words", () => {
    const [s] = readSections([sec("price_cards", { items: [{ name: "Day", price: "12", points: [" a ", "", 4] }, { name: "Week", price: 500, unit: "per day" }] })])!;
    expect(s!.fields.items).toEqual([{ name: "Day", points: ["a"] }, { name: "Week", price: 500, unit: "per day" }]);
  });
});

describe("sectionErrors", () => {
  const links = linkPolicy();
  it("accepts a filled section", () => {
    expect(sectionErrors(sec("highlights", { items: [{ icon: "star", title: "Clean cars" }] }), links)).toEqual({});
    expect(sectionErrors(sec("cta", { title: "Book today", button: { label: "", href: "" } }), links)).toEqual({});
  });
  it("names what is wrong", () => {
    expect(sectionErrors(sec("cards", { items: [] }), links).items).toMatch(/Add at least one/);
    expect(sectionErrors(sec("cards", { items: [{ title: "", text: "x" }] }), links)["items:0:title"]).toBeTruthy();
    expect(sectionErrors(sec("cta", { title: "" }), links).title).toBeTruthy();
    expect(sectionErrors(sec("text", { text: "<b>" }), links).text).toBeTruthy();
    expect(sectionErrors(sec("cta", { title: "A", button: { label: "Go", href: "nope" } }), links)["button:href"]).toBeTruthy();
    expect(sectionErrors(sec("cta", { title: "A", button: { label: "", href: "/x" } }), links)["button:label"]).toBeTruthy();
    expect(sectionErrors(sec("text", { text: "a" }, { anchor: "No Spaces" }), links).anchor).toBeTruthy();
  });
});

describe("newSection", () => {
  it("makes a fresh id each time", () => {
    const a = newSection("text", { text: "" });
    expect(a.id).toMatch(/^s-[a-z0-9]{4,}$/);
    expect(newSection("text", {}).id).not.toBe(a.id);
  });
});
