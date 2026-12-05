"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, CopyIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button, IconButton } from "../primitives/Button";

/** A short list kept inside a bigger form, one card a row: open it (in the caller's panel), remove it, and where asked reorder or copy it. */
export function EditableCards<T>({
  items, rowKey, nameOf, children, onChange, onOpen, onNew, onCopy, reorder = false, canWrite, max, newLabel, emptyText, label,
}: {
  items: T[]; rowKey: (item: T, i: number) => string; nameOf: (item: T) => string; children: (item: T) => React.ReactNode; onChange: (next: T[]) => void;
  onOpen: (i: number) => void; onNew: () => void; onCopy?: (i: number) => void; reorder?: boolean; canWrite: boolean; max: number; newLabel: string; emptyText: string; label: string;
}) {
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };
  return (
    <section aria-label={label} className="rounded-xl border border-bf-line bg-bf-surface p-5">
      {items.length === 0 ? <p className="mb-3 text-sm text-bf-muted">{emptyText}</p> : null}
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={rowKey(item, i)} className="flex flex-col gap-2 rounded-lg border border-bf-line p-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{children(item)}</div>
            <div className="flex shrink-0 items-center justify-end">
              {canWrite && reorder ? (
                <>
                  <IconButton type="button" label={`Move ${nameOf(item)} up`} icon={<ArrowUpIcon />} disabled={i === 0} onClick={() => move(i, -1)} />
                  <IconButton type="button" label={`Move ${nameOf(item)} down`} icon={<ArrowDownIcon />} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                </>
              ) : null}
              {canWrite && onCopy ? <IconButton type="button" label={`Copy ${nameOf(item)} as a new version`} icon={<CopyIcon />} disabled={items.length >= max} onClick={() => onCopy(i)} /> : null}
              <IconButton type="button" label={`Open ${nameOf(item)}`} icon={<PencilIcon />} onClick={() => onOpen(i)} />
              {canWrite ? <IconButton type="button" label={`Remove ${nameOf(item)}`} icon={<Trash2Icon />} onClick={() => onChange(items.filter((_, k) => k !== i))} /> : null}
            </div>
          </li>
        ))}
      </ul>
      {canWrite ? (
        <Button type="button" variant="secondary" size="sm" className="mt-3" disabled={items.length >= max} onClick={onNew}>
          <PlusIcon aria-hidden className="mr-1.5 size-4" />
          {newLabel}
        </Button>
      ) : null}
    </section>
  );
}
