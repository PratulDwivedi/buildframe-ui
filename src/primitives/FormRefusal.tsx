"use client";

import * as React from "react";
import { cn } from "../lib/cn";

type Answer = { error?: string | null } | null | undefined;

/** Room for a sticky header and a phone's bottom bar: a message under one of them is not on screen. */
const EDGE = 88;

/**
 * Why the server said no, brought into view. On a phone Save is often a screen or two below the top of the form, so a message there went unseen.
 *
 *   <FormRefusal states={[state, deleteState]} />
 *
 * Give it every action state it speaks for and leave it on the page (no `error &&`): it shows nothing until there is a refusal, always the
 * newest answer, and comes into view again when the same refusal is given twice.
 */
export function FormRefusal({ states, className }: { states: Answer[]; className?: string }) {
  const box = React.useRef<HTMLParagraphElement>(null);
  const [seen, setSeen] = React.useState(states);
  const [latest, setLatest] = React.useState<Answer>(() => states.find((s) => s?.error));
  const [answers, setAnswers] = React.useState(0);

  const changed = states.find((s, i) => s !== seen[i]);
  if (changed) {
    setSeen(states);
    setLatest(changed);
    setAnswers((n) => n + 1);
  }

  React.useEffect(() => {
    const el = box.current;
    if (!answers || !el) return;
    const { top, bottom } = el.getBoundingClientRect();
    if (top < EDGE || bottom > window.innerHeight - EDGE) el.scrollIntoView?.({ block: "center" });
  }, [answers]);

  if (!latest?.error) return null;
  return (
    <p ref={box} role="alert" className={cn("rounded-lg border border-bf-danger-line bg-bf-danger-bg px-4 py-3 text-sm font-semibold text-bf-danger-ink", className)}>
      {latest.error}
    </p>
  );
}
