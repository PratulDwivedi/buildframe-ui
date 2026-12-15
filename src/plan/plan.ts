// A tenant's plan and what it has used against the plan's limits, as a product's usage read returns it. Plain types and sentences, no
// React and no server code, so a server component, a client screen and a server action can all use them. Each product names its own
// limits (menu items, listings, projects, team members, storage); nothing product specific lives here.

export type PlanUsage = {
  plan_name: string | null;
  plan_code: string | null;
  /** `trial`, `active`, `suspended` or `cancelled`. */
  status: string;
  trial_ends_at: string | null;
  days_left: number | null;
  /** Null when the tenant has no plan limits. A key the plan does not set is absent. */
  limits: Record<string, number | undefined> | null;
  usage: Record<string, number | undefined>;
};

/** One bar of the card: which limit, what to call it, and how its numbers read (`size` for megabytes). */
export type PlanMeterRow = { key: string; label: string; format?: "count" | "size" };

export type PlanMeter = { key: string; label: string; text: string; pct: number; tone: "brand" | "warn" | "bad" };

export const PLAN_STATUS = {
  trial: { tone: "warn", text: "Free trial" },
  active: { tone: "ok", text: "Active" },
  suspended: { tone: "bad", text: "Trial ended" },
  cancelled: { tone: "off", text: "Cancelled" },
} as const;

/** "5 GB" or "700 MB": a storage figure as a person reads it. */
export function sizeLabel(mb: number): string {
  return mb >= 1024 ? `${Number((mb / 1024).toFixed(1))} GB` : `${mb} MB`;
}

const figure = (row: PlanMeterRow, n: number) => (row.format === "size" ? sizeLabel(Math.round(n)) : String(n));

/** The bars of the plan card: one per limit the plan sets, in the order of `rows`. Nothing for a limit the plan does not set. */
export function planMeters(u: PlanUsage, rows: PlanMeterRow[]): PlanMeter[] {
  const out: PlanMeter[] = [];
  for (const row of rows) {
    const limit = u.limits?.[row.key];
    if (limit == null) continue;
    const used = u.usage[row.key] ?? 0;
    const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 100;
    out.push({ key: row.key, label: row.label, text: `${figure(row, used)} of ${figure(row, limit)}`, pct, tone: used >= limit ? "bad" : pct >= 90 ? "warn" : "brand" });
  }
  return out;
}

/** Whether the card is worth showing: a running trial, an ended one, or any limit. An active tenant with no limits sees nothing. */
export function showPlanCard(u: PlanUsage | null, rows: PlanMeterRow[]): u is PlanUsage {
  return !!u && (u.status === "trial" || u.status === "suspended" || planMeters(u, rows).length > 0);
}

/** "9 days left", "1 day left" or "Ends today" during a trial; null otherwise. */
export function trialDaysText(u: PlanUsage): string | null {
  if (u.status !== "trial" || u.days_left === null) return null;
  return u.days_left === 0 ? "Ends today" : `${u.days_left} ${u.days_left === 1 ? "day" : "days"} left`;
}

export type PlanNotes = Partial<Record<"trial" | "suspended" | "active", string>>;

const NOTES: Required<PlanNotes> = {
  suspended: "Your trial has ended. Your public pages stay online, but the console is read only until a plan is chosen. Contact Buildframe to choose one.",
  trial: "Every feature is included in the trial. To choose a plan, contact Buildframe.",
  active: "What you already have always stays. When a limit is reached you cannot add more until you remove some or change your plan. To change your plan, contact Buildframe.",
};

/** The one line under the bars; a product may replace any of the three with its own words. */
export function planNote(u: PlanUsage, notes: PlanNotes = {}): string {
  const state = u.status === "suspended" ? "suspended" : u.status === "trial" ? "trial" : "active";
  return notes[state] ?? NOTES[state];
}

/**
 * Why a picture was refused when the cause is the plan's storage: the database refuses an upload past the limit with the same generic
 * security error as a role that may not upload, so the screen asks for the usage and explains. Null when storage is not the cause
 * (no limit, or room left).
 */
export function storageRefusal(u: PlanUsage | null): string | null {
  const limit = u?.limits?.storage_mb;
  if (!u || limit == null || (u.usage.storage_mb ?? 0) < limit) return null;
  return `Your plan allows ${sizeLabel(limit)} of pictures and files and you have used it. Delete some pictures or upgrade your plan to add more`;
}
