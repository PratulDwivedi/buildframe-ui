import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { DayTrend } from "./DayTrend";

beforeAll(() => {
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
});

describe("DayTrend", () => {
  it("reads days as '23 Nov' and figures the Indian way", () => {
    render(<DayTrend data={[{ day: "2026-11-23", a: 1234567 }, { day: "2026-12-01", a: 2 }]} series={[{ key: "a", label: "Views" }]} label="Views by day" />);
    fireEvent.click(screen.getByRole("button", { name: "Show table" }));
    expect(screen.getByRole("row", { name: "23 Nov 12,34,567" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "1 Dec 2" })).toBeTruthy();
  });
});
