import * as React from "react";
import { DashCard } from "../dashboard/Stats";
import { StatusPill } from "../primitives/Status";
import { ProgressBar } from "../primitives/Progress";
import { PLAN_STATUS, planMeters, planNote, showPlanCard, trialDaysText, type PlanMeterRow, type PlanNotes, type PlanUsage } from "./plan";

/**
 * The plan, the days left of a trial and each limit against what is used. The product says which limits to show (`meters`) and may
 * replace the line under the bars (`notes`). Absent when there is nothing to say (an active tenant with no limits, or no plan).
 */
export function PlanCard({ usage, meters, notes }: { usage: PlanUsage | null; meters: PlanMeterRow[]; notes?: PlanNotes }) {
  if (!showPlanCard(usage, meters)) return null;
  const state = PLAN_STATUS[usage.status as keyof typeof PLAN_STATUS] ?? PLAN_STATUS.active;
  const bars = planMeters(usage, meters);
  const days = trialDaysText(usage);
  return (
    <DashCard title={usage.plan_name ? `Your plan: ${usage.plan_name}` : "Your plan"}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <StatusPill tone={state.tone}>{state.text}</StatusPill>
          {days ? <span className="text-bf-muted">{days}</span> : null}
        </div>
        {bars.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {bars.map((m) => (
              <div key={m.key} className="space-y-1">
                <div className="flex justify-between gap-2 text-sm">
                  <span className="text-bf-muted">{m.label}</span>
                  <span className="font-medium tabular-nums">{m.text}</span>
                </div>
                <ProgressBar value={m.pct} label={`${m.label}: ${m.text}`} tone={m.tone} size="sm" />
              </div>
            ))}
          </div>
        ) : null}
        <p className="text-xs text-bf-muted">{planNote(usage, notes)}</p>
      </div>
    </DashCard>
  );
}
