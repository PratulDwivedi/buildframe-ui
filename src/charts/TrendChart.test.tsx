import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { TrendChart } from "./TrendChart";

beforeAll(() => {
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
});

const data = [{ day: "2026-01-01", a: 2, b: 1 }, { day: "2026-01-02", a: 0, b: 3 }];
const two = [{ key: "a", label: "Alpha" }, { key: "b", label: "Beta" }];

describe("TrendChart", () => {
  it("names the chart and shows a legend for two series", () => {
    render(<TrendChart data={data} xKey="day" series={two} label="Counts by day" />);
    expect(screen.getByRole("img", { name: "Counts by day" })).toBeTruthy();
    expect(screen.getByText("Alpha")).toBeTruthy();
  });
  it("shows no legend for one series", () => {
    render(<TrendChart data={data} xKey="day" series={[two[0]]} label="x" />);
    expect(screen.queryByText("Alpha")).toBeNull();
  });
  it("gives the same figures as a table", () => {
    render(<TrendChart data={data} xKey="day" series={two} label="Counts by day" formatX={(v) => v.slice(8)} />);
    fireEvent.click(screen.getByRole("button", { name: "Show table" }));
    expect(screen.getByRole("table", { name: "Counts by day" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "02 0 3" })).toBeTruthy();
  });
  it("says so when there is nothing to draw", () => {
    render(<TrendChart data={[{ day: "2026-01-01", a: 0 }]} xKey="day" series={[two[0]]} label="x" />);
    expect(screen.getByText("Nothing in this period.")).toBeTruthy();
  });
});
