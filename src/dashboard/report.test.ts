import { describe, expect, it } from "vitest";
import { dayIn, dayLong, heatGrid, hourText, parsePeriod, periodHref, rateText, tileText } from "./report";

describe("parsePeriod", () => {
  const today = "2026-12-10";
  it("is the last 30 days when nothing is asked", () => expect(parsePeriod({}, today)).toEqual({ from: "2026-11-11", to: today, days: 30, custom: false }));
  it.each([7, 90])("takes %i days", (d) => expect(parsePeriod({ days: String(d) }, today).days).toBe(d));
  it("ignores a number of days that is not offered", () => expect(parsePeriod({ days: "45" }, today).days).toBe(30));
  it("reads the first of a repeated value", () => expect(parsePeriod({ days: ["7", "90"] }, today).days).toBe(7));
  it("takes a range of its own, ends included", () =>
    expect(parsePeriod({ from: "2026-12-01", to: "2026-12-05" }, today)).toEqual({ from: "2026-12-01", to: "2026-12-05", days: 5, custom: true }));
  it("takes exactly 180 days and no more", () => {
    expect(parsePeriod({ from: "2026-06-14", to: "2026-12-10" }, today).custom).toBe(true);
    expect(parsePeriod({ from: "2026-06-13", to: "2026-12-10" }, today).custom).toBe(false);
  });
  it.each([
    [{ from: "2026-12-05", to: "2026-12-01" }],
    [{ from: "2026-12-01", to: "2026-12-31" }],
    [{ from: "x", to: "y" }],
    [{ from: "2026-02-31", to: "2026-03-02" }],
    [{ from: "2026-12-01" }],
  ])("falls back to 30 days for %j", (sp) => expect(parsePeriod(sp, today).custom).toBe(false));
});

describe("periodHref", () => {
  it("keeps the address short", () => {
    const p = parsePeriod({}, "2026-12-10");
    expect(periodHref("/admin", p, "overview")).toBe("/admin");
    expect(periodHref("/admin", p, "fleet")).toBe("/admin?tab=fleet");
    expect(periodHref("/admin", parsePeriod({ days: "7" }, "2026-12-10"), "x")).toBe("/admin?days=7&tab=x");
    expect(periodHref("/a", parsePeriod({ from: "2026-12-01", to: "2026-12-05" }, "2026-12-10"), "overview")).toBe("/a?from=2026-12-01&to=2026-12-05");
  });
});

describe("tiles and rates", () => {
  it("writes a rate as a fraction while the base is small", () => {
    expect(rateText(3, 10)).toBe("3 of 10");
    expect(rateText(30, 100)).toBe("30%");
    expect(rateText(19, 19)).toBe("19 of 19");
    expect(rateText(1, 20)).toBe("5%");
    expect(rateText(0, 0)).toBe("None yet");
  });
  it("reads a tile", () => {
    expect(tileText({ now: 12345 })).toBe("12,345");
    expect(tileText({ now: 1234567 })).toBe("12,34,567");
    expect(tileText({ now: null })).toBe("None yet");
    expect(tileText({ now: 0 })).toBe("0");
    expect(tileText({ now: 2, of: 4 }, "rate")).toBe("2 of 4");
    expect(tileText({ now: null, of: null }, "rate")).toBe("None yet");
  });
  it("hands a format of the product's own to it, and falls back to a count", () => {
    const money = (n: number, f: string) => (f === "money" ? `Rs ${n}` : null);
    expect(tileText({ now: 5 }, "money", money)).toBe("Rs 5");
    expect(tileText({ now: 5 }, "hours", money)).toBe("5");
    expect(tileText({ now: 5 }, "money")).toBe("5");
    expect(tileText({ now: null }, "money", money)).toBe("None yet");
    expect(tileText({ now: 5 }, "count", () => "never")).toBe("5");
  });
});

describe("days", () => {
  it("writes a day in a time zone", () => {
    const at = new Date("2026-12-10T20:00:00Z");
    expect(dayIn(at, "Asia/Kolkata")).toBe("2026-12-11");
    expect(dayIn(at, "UTC")).toBe("2026-12-10");
  });
  it("writes a day long", () => expect(dayLong("2026-11-23")).toBe("23 Nov 2026"));
});

describe("heatGrid", () => {
  it("puts views on their weekday and hour and finds the busiest", () => {
    const g = heatGrid([{ dow: 1, hour: 9, n: 3 }, { dow: 7, hour: 23, n: 5 }, { dow: 9, hour: 1, n: 99 }, { dow: 2, hour: 30, n: 99 }]);
    expect(g.rows[0]!.cells[9]).toBe(3);
    expect(g.rows[6]!.cells[23]).toBe(5);
    expect(g.max).toBe(5);
    expect(g.busiest).toBe("Sunday, 11 pm");
  });
  it("has no busiest hour when empty", () => expect(heatGrid([]).busiest).toBeNull());
  it("writes hours", () => {
    expect(hourText(0)).toBe("12 am");
    expect(hourText(12)).toBe("12 pm");
    expect(hourText(15)).toBe("3 pm");
  });
});
