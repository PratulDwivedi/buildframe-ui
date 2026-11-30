import { describe, expect, it } from "vitest";
import { formatDateText, formatTimeText, parseDate, parseTime, toggleMeridiem, todayIn } from "../src/datetime/parse";

const today = "2026-11-30";
const dmy = (s: string) => parseDate(s, "DD/MM/YYYY", today);

describe("parseDate, day-first", () => {
  it.each(["1/12/2026", "01-12-2026", "1.12.26", "01122026", "011226", "1/12", "0112", "1 dec", "1 Dec 2026", "1-December-26", "dec 1, 2026", "2026-12-01", " 1 / 12 / 2026 "])(
    "reads %s as 1 Dec 2026",
    (typed) => expect(dmy(typed)).toBe("2026-12-01"),
  );
  it.each(["31/2/2026", "13/13", "29/2/2027", "0/1/2026", "1/12/202", "abc", "1", "123", "12345", "1 de", "1 foo", "1/1/1800"])("refuses %s", (typed) =>
    expect(dmy(typed)).toBeNull(),
  );
  it("keeps an empty box empty", () => expect(dmy("  ")).toBe(""));
  it("takes a leap day in a leap year", () => expect(dmy("29/2/2028")).toBe("2028-02-29"));
  it("reads a two-digit year as this century only up to 20 years ahead", () => {
    expect(dmy("1/1/46")).toBe("2046-01-01");
    expect(dmy("1/1/47")).toBe("1947-01-01");
    expect(dmy("5/6/85")).toBe("1985-06-05");
  });
});

describe("parseDate, other tenant formats", () => {
  it("reads month first", () => {
    expect(parseDate("12/1", "MM/DD/YYYY", today)).toBe("2026-12-01");
    expect(parseDate("12012026", "MM/DD/YYYY", today)).toBe("2026-12-01");
  });
  it("reads year first", () => {
    expect(parseDate("20261201", "YYYY-MM-DD", today)).toBe("2026-12-01");
    expect(parseDate("261201", "YYYY-MM-DD", today)).toBe("2026-12-01");
    expect(parseDate("12-1", "YYYY-MM-DD", today)).toBe("2026-12-01");
  });
  it("types DD MMM YYYY as day, month, year, and reads its own output back", () => {
    expect(parseDate("0112", "DD MMM YYYY", today)).toBe("2026-12-01");
    expect(parseDate("01 Dec 2026", "DD MMM YYYY", today)).toBe("2026-12-01");
  });
});

describe("formatDateText", () => {
  it.each([
    ["DD/MM/YYYY", "01/12/2026"],
    ["MM/DD/YYYY", "12/01/2026"],
    ["YYYY-MM-DD", "2026-12-01"],
    ["DD MMM YYYY", "01 Dec 2026"],
    ["something else", "01/12/2026"],
  ])("writes %s, and reads it back", (format, text) => {
    expect(formatDateText("2026-12-01", format)).toBe(text);
    expect(parseDate(text, format, today)).toBe("2026-12-01");
  });
  it("writes nothing for no value", () => expect(formatDateText("", "DD/MM/YYYY")).toBe(""));
});

describe("parseTime", () => {
  it.each([
    ["10:30", "10:30"], ["10.30", "10:30"], ["1030", "10:30"], ["10 30", "10:30"], ["5", "05:00"], ["05", "05:00"], ["500", "05:00"],
    ["1730", "17:30"], ["17:30", "17:30"], ["530p", "17:30"], ["5:30 pm", "17:30"], ["5:30 P.M.", "17:30"], ["12 am", "00:00"],
    ["12 pm", "12:00"], ["12:05a", "00:05"], ["0", "00:00"], ["10:07", "10:07"],
  ])("reads %s as %s", (typed, value) => expect(parseTime(typed)).toBe(value));
  it.each(["25:00", "10:75", "13 pm", "0 am", "abc", "10:3", "12345"])("refuses %s", (typed) => expect(parseTime(typed)).toBeNull());
  it("keeps an empty box empty", () => expect(parseTime("")).toBe(""));
});

describe("formatTimeText and the AM/PM button", () => {
  it("writes 12 and 24 hour clocks and reads them back", () => {
    for (const v of ["00:00", "05:30", "12:00", "17:30", "23:59"]) {
      expect(parseTime(formatTimeText(v, "12h"))).toBe(v);
      expect(parseTime(formatTimeText(v, "24h"))).toBe(v);
    }
    expect(formatTimeText("17:30", "12h")).toBe("05:30 PM");
    expect(formatTimeText("00:15", "12h")).toBe("12:15 AM");
    expect(formatTimeText("17:30", "24h")).toBe("17:30");
    expect(formatTimeText("", "12h")).toBe("");
  });
  it("moves a time by twelve hours", () => {
    expect(toggleMeridiem("05:00")).toBe("17:00");
    expect(toggleMeridiem("12:30")).toBe("00:30");
  });
});

describe("todayIn", () => {
  it("is the date in that zone, not the device's", () => {
    const at = new Date("2026-11-30T20:00:00Z");
    expect(todayIn("Asia/Kolkata", at)).toBe("2026-12-01");
    expect(todayIn("America/New_York", at)).toBe("2026-11-30");
  });
});
