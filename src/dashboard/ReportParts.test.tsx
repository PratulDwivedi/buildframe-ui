import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
let query = "";
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/admin/analytics",
  useSearchParams: () => new URLSearchParams(query),
}));

import { CountBars, HeatMap, PeriodBar } from "./ReportParts";
import { parsePeriod } from "./report";

beforeEach(() => {
  push.mockClear();
  query = "";
});

describe("PeriodBar", () => {
  const today = "2026-12-10";
  it("marks the open period and drops ?days for the default", () => {
    render(<PeriodBar period={parsePeriod({}, today)} today={today} />);
    expect(screen.getByRole("button", { name: "30 days" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "7 days" }));
    expect(push).toHaveBeenLastCalledWith("/admin/analytics?days=7");
    fireEvent.click(screen.getByRole("button", { name: "30 days" }));
    expect(push).toHaveBeenLastCalledWith("/admin/analytics");
  });
  it("draws the shared date field, not the browser's own date input", () => {
    const { container } = render(<PeriodBar period={parsePeriod({ from: "2026-12-01", to: "2026-12-05" }, today)} today={today} />);
    expect(container.querySelector('input[type="date"]')).toBeNull();
    expect(screen.getAllByRole("textbox").length).toBeGreaterThanOrEqual(2);
  });
  it("keeps the open tab", () => {
    query = "tab=sources";
    render(<PeriodBar period={parsePeriod({}, today)} today={today} />);
    fireEvent.click(screen.getByRole("button", { name: "90 days" }));
    expect(push).toHaveBeenLastCalledWith("/admin/analytics?tab=sources&days=90");
  });
  it("sends a range of its own and marks it open", () => {
    render(<PeriodBar period={parsePeriod({ from: "2026-12-01", to: "2026-12-05" }, today)} today={today} />);
    expect(screen.getByRole("button", { name: "30 days" }).getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(push).toHaveBeenLastCalledWith("/admin/analytics?from=2026-12-01&to=2026-12-05");
  });
});

describe("CountBars", () => {
  it("writes figures the Indian way", () => {
    render(<CountBars rows={[{ key: "a", label: "Alpha", value: 1234567 }]} />);
    expect(screen.getByText("12,34,567")).toBeTruthy();
  });
});

describe("HeatMap", () => {
  it("says so when there is nothing", () => {
    render(<HeatMap hours={[]} />);
    expect(screen.getByText("Nothing in this period.")).toBeTruthy();
  });
  it("names the busiest hour and gives every square its figure", () => {
    render(<HeatMap hours={[{ dow: 1, hour: 9, n: 1 }, { dow: 3, hour: 18, n: 4 }]} />);
    expect(screen.getByText(/Busiest: Wednesday, 6 pm \(4 views\)\./)).toBeTruthy();
    expect(screen.getByTitle("Monday, 9 am: 1 view")).toBeTruthy();
    expect(screen.getByTitle("Wednesday, 6 pm: 4 views")).toBeTruthy();
  });
});
