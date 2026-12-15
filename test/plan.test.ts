import { planMeters, planNote, PLAN_STATUS, showPlanCard, sizeLabel, storageRefusal, trialDaysText, type PlanMeterRow, type PlanUsage } from "../src/plan/plan";

const ROWS: PlanMeterRow[] = [
  { key: "items", label: "Menu items" },
  { key: "staff", label: "Team members" },
  { key: "storage_mb", label: "Pictures and files", format: "size" },
];

const plan = (over: Partial<PlanUsage> = {}): PlanUsage => ({
  plan_name: "Starter", plan_code: "s", status: "active", trial_ends_at: null, days_left: null,
  limits: { items: 40, staff: 2, storage_mb: 1024 }, usage: { items: 36, staff: 2, storage_mb: 300.4 }, ...over,
});

describe("sizeLabel", () => {
  it("writes MB below a gigabyte and GB from it", () => {
    expect(sizeLabel(700)).toBe("700 MB");
    expect(sizeLabel(1024)).toBe("1 GB");
    expect(sizeLabel(5120)).toBe("5 GB");
    expect(sizeLabel(1536)).toBe("1.5 GB");
  });
});

describe("planMeters", () => {
  it("gives one bar per limit the plan sets, in the order of the rows, with the right tone", () => {
    const m = planMeters(plan(), ROWS);
    expect(m.map((x) => x.key)).toEqual(["items", "staff", "storage_mb"]);
    expect(m[0]).toMatchObject({ text: "36 of 40", pct: 90, tone: "warn" });
    expect(m[1]).toMatchObject({ text: "2 of 2", pct: 100, tone: "bad" });
    expect(m[2]).toMatchObject({ text: "300 MB of 1 GB", tone: "brand" });
  });
  it("skips a limit the plan does not set, and gives nothing without limits", () => {
    expect(planMeters(plan({ limits: { items: 40 } }), ROWS).map((x) => x.key)).toEqual(["items"]);
    expect(planMeters(plan({ limits: null }), ROWS)).toEqual([]);
  });
  it("treats a limit of zero as full, never divides by it", () => {
    expect(planMeters(plan({ limits: { items: 0 }, usage: { items: 0 } }), ROWS)[0]).toMatchObject({ pct: 100, tone: "bad" });
  });
  it("counts a missing usage figure as none", () => {
    expect(planMeters(plan({ usage: {} }), ROWS)[0]).toMatchObject({ text: "0 of 40", pct: 0 });
  });
});

describe("showPlanCard", () => {
  it("hides for an active restaurant with no limits, shows for a trial, an ended trial and any limit", () => {
    expect(showPlanCard(null, ROWS)).toBe(false);
    expect(showPlanCard(plan({ limits: null }), ROWS)).toBe(false);
    expect(showPlanCard(plan({ limits: null, status: "trial" }), ROWS)).toBe(true);
    expect(showPlanCard(plan({ limits: null, status: "suspended" }), ROWS)).toBe(true);
    expect(showPlanCard(plan(), ROWS)).toBe(true);
  });
});

describe("trialDaysText", () => {
  it("says days, one day, today, and nothing outside a trial", () => {
    expect(trialDaysText(plan({ status: "trial", days_left: 9 }))).toBe("9 days left");
    expect(trialDaysText(plan({ status: "trial", days_left: 1 }))).toBe("1 day left");
    expect(trialDaysText(plan({ status: "trial", days_left: 0 }))).toBe("Ends today");
    expect(trialDaysText(plan({ status: "trial", days_left: null }))).toBeNull();
    expect(trialDaysText(plan({ status: "active", days_left: 9 }))).toBeNull();
  });
});

describe("planNote and storageRefusal", () => {
  it("has a line for each state and never writes a dash", () => {
    for (const status of ["trial", "suspended", "active", "cancelled"]) expect(planNote(plan({ status }))).not.toMatch(/[–—]/);
    expect(planNote(plan({ status: "suspended" }))).toMatch(/trial has ended/i);
  });
  it("lets a product replace a line", () => {
    expect(planNote(plan({ status: "trial" }), { trial: "Own words." })).toBe("Own words.");
    expect(planNote(plan({ status: "active" }), { trial: "Own words." })).not.toBe("Own words.");
  });
  it("explains a refused upload when the plan's storage is used up, and says nothing otherwise", () => {
    expect(storageRefusal(plan({ limits: { storage_mb: 1024 }, usage: { storage_mb: 1024 } }))).toContain("1 GB");
    expect(storageRefusal(plan({ limits: { storage_mb: 1024 }, usage: { storage_mb: 10 } }))).toBeNull();
    expect(storageRefusal(plan({ limits: null }))).toBeNull();
    expect(storageRefusal(null)).toBeNull();
    expect(storageRefusal(plan({ limits: { storage_mb: 1024 }, usage: { storage_mb: 2000 } }))).not.toMatch(/[–—]/);
  });
});

describe("PLAN_STATUS", () => {
  it("names the four states a person can see", () => {
    expect(PLAN_STATUS.trial.text).toBe("Free trial");
    expect(PLAN_STATUS.suspended.text).toBe("Trial ended");
    expect(Object.keys(PLAN_STATUS).sort()).toEqual(["active", "cancelled", "suspended", "trial"]);
  });
});
