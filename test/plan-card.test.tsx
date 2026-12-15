import * as React from "react";
import { render, screen } from "@testing-library/react";
import { PlanCard } from "../src/plan/PlanCard";
import type { PlanMeterRow, PlanUsage } from "../src/plan/plan";

const ROWS: PlanMeterRow[] = [
  { key: "items", label: "Menu items" },
  { key: "storage_mb", label: "Pictures and files", format: "size" },
];

const base: PlanUsage = {
  plan_name: "Growth", plan_code: "g", status: "trial", trial_ends_at: "2026-12-19T00:00:00Z", days_left: 3,
  limits: { items: 150, storage_mb: 5120 }, usage: { items: 12, storage_mb: 40 },
};

describe("PlanCard", () => {
  it("shows the plan, the days left and each limit", () => {
    render(<PlanCard usage={base} meters={ROWS} />);
    expect(screen.getByText("Your plan: Growth")).toBeTruthy();
    expect(screen.getByText("Free trial")).toBeTruthy();
    expect(screen.getByText("3 days left")).toBeTruthy();
    expect(screen.getByText("12 of 150")).toBeTruthy();
    expect(screen.getByText("40 MB of 5 GB")).toBeTruthy();
    expect(screen.getAllByRole("progressbar")).toHaveLength(2);
  });
  it("says the trial ended and that the console is read only", () => {
    render(<PlanCard usage={{ ...base, status: "suspended", days_left: 0 }} meters={ROWS} />);
    expect(screen.getByText("Trial ended")).toBeTruthy();
    expect(screen.getByText(/read only/i)).toBeTruthy();
  });
  it("uses the product's own note when given", () => {
    render(<PlanCard usage={base} meters={ROWS} notes={{ trial: "Order as much as you like during the trial." }} />);
    expect(screen.getByText("Order as much as you like during the trial.")).toBeTruthy();
  });
  it("renders nothing without a plan, or for an active restaurant with no limits", () => {
    expect(render(<PlanCard usage={null} meters={ROWS} />).container.innerHTML).toBe("");
    expect(render(<PlanCard usage={{ ...base, status: "active", limits: null }} meters={ROWS} />).container.innerHTML).toBe("");
  });
  it("names a bar for screen readers", () => {
    render(<PlanCard usage={base} meters={ROWS} />);
    expect(screen.getByRole("progressbar", { name: "Menu items: 12 of 150" })).toBeTruthy();
  });
});
