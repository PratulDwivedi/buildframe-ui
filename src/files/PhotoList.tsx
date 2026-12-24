'use client';

import * as React from 'react';
import { ArrowDownIcon, ArrowUpIcon, ImagePlusIcon, XIcon } from 'lucide-react';
import { Button, IconButton } from '../primitives/Button';
import { FormError, Input } from '../primitives/Field';
import { PHOTO_TYPES } from './prepare';

export type PhotoItem = { url: string; caption: string };

/**
 * An ordered list of pictures: add from the phone or computer, move up and down (the first is the cover), write a caption, remove.
 * It only edits the list it is given; the caller saves it (each product's own Save). `max` stops adding past a limit.
 */
export function PhotoList({
  items, onChange, upload, canWrite, max = 40, emptyText = 'No photos yet.', addLabel = 'Add photos', hasCover = true, onBusyChange,
}: {
  items: PhotoItem[]; onChange: (next: PhotoItem[]) => void; /** Stores one picture and answers its address; throws an Error whose message the person can read. */
  upload: (file: File) => Promise<string>; canWrite: boolean; max?: number; emptyText?: string; addLabel?: string; hasCover?: boolean;
  /** Told when an upload starts and ends, so the caller can hold its Save until the pictures are in the list. */
  onBusyChange?: (busy: boolean) => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const input = React.useRef<HTMLInputElement>(null);
  // An upload ends after the list may have changed (a move, a remove, a caption), so the new pictures join the list as it is then.
  const latest = React.useRef(items);
  React.useEffect(() => {
    latest.current = items;
  }, [items]);

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (input.current) input.current.value = '';
    if (!files.length) return;
    setError(null);
    const room = max - items.length;
    if (files.length > room) setError(room > 0 ? `Only ${room} more ${room === 1 ? 'photo fits' : 'photos fit'} (the most is ${max}).` : `The most is ${max} photos.`);
    setBusy(true);
    onBusyChange?.(true);
    const added: PhotoItem[] = [];
    try {
      for (const file of files.slice(0, Math.max(room, 0))) added.push({ url: await upload(file), caption: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The image could not be uploaded.');
    } finally {
      setBusy(false);
      if (added.length) onChange([...latest.current, ...added].slice(0, max));
      onBusyChange?.(false);
    }
  }

  return (
    <div>
      {items.length === 0 ? <p className="mb-3 text-sm text-bf-muted">{emptyText}</p> : null}
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={it.url} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-bf-line p-2 sm:flex-nowrap">
            {/* eslint-disable-next-line @next/next/no-img-element -- the tenant's own upload */}
            <img src={it.url} alt={it.caption || `Photo ${i + 1}`} className="size-16 shrink-0 rounded-md object-cover" />
            {/* On a phone the caption takes its own line, under the picture and its buttons. */}
            <div className="order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
              <Input value={it.caption} maxLength={200} placeholder={hasCover && i === 0 ? 'Cover photo caption' : 'Caption'} disabled={!canWrite} onChange={(e) => onChange(items.map((x, k) => (k === i ? { ...x, caption: e.target.value } : x)))} aria-label={`Caption for photo ${i + 1}`} />
            </div>
            {canWrite ? (
              <div className="ml-auto flex shrink-0 items-center">
                <IconButton label="Move up" icon={<ArrowUpIcon />} disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton label="Move down" icon={<ArrowDownIcon />} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton label="Remove photo" icon={<XIcon />} onClick={() => onChange(items.filter((_, k) => k !== i))} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {canWrite ? (
        <div className="mt-3">
          <Button type="button" variant="secondary" pending={busy} disabled={items.length >= max} onClick={() => input.current?.click()}>
            <ImagePlusIcon /> {addLabel}
          </Button>
          <input ref={input} type="file" multiple accept={PHOTO_TYPES.join(',')} onChange={pick} className="hidden" aria-label={addLabel} />
        </div>
      ) : null}
      <FormError message={error} className="mt-3" />
    </div>
  );
}
