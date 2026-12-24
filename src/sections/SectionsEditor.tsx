"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { cn } from "../lib/cn";
import { Combobox, type ComboOption } from "../combobox/Combobox";
import { useConfirm } from "../overlay/ConfirmDialog";
import { SlideOver } from "../overlay/SlideOver";
import { Button, IconButton } from "../primitives/Button";
import { Field, Input } from "../primitives/Field";
import { StatusPill } from "../primitives/Status";
import { DEFAULT_LINK_POLICY, type LinkPolicy } from "../site/link-policy";
import { BUILTIN_KINDS, type SectionKind } from "./kinds";
import { newSection, readSections, sectionErrors, SECTION_LIMITS as L, type Section } from "./model";

/**
 * The list of a page's sections: add, move up and down, hide, remove, and edit each one in a panel from the right. It only edits
 * the list it is given; the product saves it with its own Save. It may sit inside that page's form.
 */
export function SectionsEditor({
  value,
  onChange,
  kinds = [],
  builtins = BUILTIN_KINDS,
  links = DEFAULT_LINK_POLICY,
  linkOptions = [],
  upload,
  disabled = false,
  emptyText = "No sections yet.",
}: {
  value: Section[];
  onChange: (next: Section[]) => void;
  /** The product's own section types, listed after the built-in ones. */
  kinds?: SectionKind[];
  builtins?: SectionKind[];
  links?: LinkPolicy;
  linkOptions?: ComboOption[];
  upload?: (file: File) => Promise<string>;
  disabled?: boolean;
  emptyText?: string;
}) {
  const all = React.useMemo(() => [...builtins, ...kinds], [builtins, kinds]);
  const kindOf = (type: string) => all.find((k) => k.type === type);
  const [draft, setDraft] = React.useState<Section | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const { confirm, dialog } = useConfirm();
  const formId = React.useId();
  // A confirm answers later: the list may have changed by then.
  const latest = React.useRef(value);
  latest.current = value;

  const open = (s: Section) => {
    setErrors({});
    setDraft(s);
  };
  const move = (i: number, d: -1 | 1) => {
    const next = value.slice();
    [next[i], next[i + d]] = [next[i + d]!, next[i]!];
    onChange(next);
  };
  const toggle = (id: string) =>
    onChange(
      value.map((s) => {
        if (s.id !== id) return s;
        const { hidden, ...rest } = s;
        return hidden ? rest : { ...rest, hidden: true };
      }),
    );
  async function remove(s: Section, name: string) {
    if (!(await confirm({ title: `Remove "${name}"?`, message: "It leaves the website when you save.", confirmLabel: "Remove", tone: "danger" }))) return;
    onChange(latest.current.filter((x) => x.id !== s.id));
  }

  function done(e: React.FormEvent) {
    e.preventDefault();
    // The panel is drawn outside the page's form, but React still passes its submit up to it.
    e.stopPropagation();
    if (!draft) return;
    const kind = kindOf(draft.type);
    const found = { ...sectionErrors(draft, links), ...kind?.validate?.(draft) };
    setErrors(found);
    if (Object.keys(found).length) return;
    // Stored as it will be read: trimmed, and without empty values.
    const [clean] = readSections([draft], { links, types: all.map((k) => k.type) }) ?? [];
    const next = { ...(clean ?? draft), id: draft.id };
    onChange(value.some((s) => s.id === next.id) ? value.map((s) => (s.id === next.id ? next : s)) : [...value, next]);
    setDraft(null);
  }

  const kind = draft ? kindOf(draft.type) : undefined;
  const Form = kind?.form;
  const patch = (p: Partial<Section>) => setDraft((d) => (d ? { ...d, ...p } : d));

  return (
    <div className="space-y-3">
      {value.length === 0 ? <p className="text-sm text-bf-muted">{emptyText}</p> : null}
      <ol className="space-y-2">
        {value.map((s, i) => {
          const name = s.heading || (typeof s.fields.title === "string" && s.fields.title) || kindOf(s.type)?.label || s.type;
          const n = i + 1;
          return (
            <li key={s.id} className="flex flex-col gap-2 rounded-lg border border-bf-line bg-bf-surface p-3 sm:flex-row sm:items-center">
              <div className={cn("min-w-0 flex-1", s.hidden && "opacity-55")}>
                <p className="truncate text-sm font-semibold text-bf-ink">{name}</p>
                {/* The kind is said once: a section with no heading is already named by it. */}
                {name === (kindOf(s.type)?.label ?? s.type) ? null : <p className="text-xs text-bf-muted">{kindOf(s.type)?.label ?? s.type}</p>}
              </div>
              {s.hidden ? <StatusPill tone="off" className="self-start sm:self-center">Hidden</StatusPill> : null}
              {disabled ? null : (
                <div className="flex shrink-0 items-center justify-end gap-1">
                  <IconButton type="button" icon={<PencilIcon />} label={`Edit section ${n}`} onClick={() => open(s)} />
                  <IconButton type="button" icon={s.hidden ? <EyeOffIcon /> : <EyeIcon />} label={`${s.hidden ? "Show" : "Hide"} section ${n}`} onClick={() => toggle(s.id)} />
                  <IconButton type="button" icon={<ArrowUpIcon />} label={`Move section ${n} up`} disabled={i === 0} onClick={() => move(i, -1)} />
                  <IconButton type="button" icon={<ArrowDownIcon />} label={`Move section ${n} down`} disabled={i === value.length - 1} onClick={() => move(i, 1)} />
                  <IconButton type="button" icon={<Trash2Icon />} label={`Remove section ${n}`} onClick={() => remove(s, String(name))} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {disabled ? null : (
        <Combobox
          aria-label="Add a section"
          value=""
          clearable={false}
          disabled={value.length >= L.sections}
          placeholder={value.length >= L.sections ? `A page holds at most ${L.sections} sections` : "Add a section"}
          options={all.map((k) => ({ value: k.type, label: k.label, hint: k.hint }))}
          onChange={(type) => {
            const k = kindOf(type);
            if (k) open(newSection(type, k.create()));
          }}
        />
      )}
      {dialog}
      <SlideOver
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={kind?.label ?? "Section"}
        width="lg"
        closeOnBackdrop={false}
        footer={(close) => (
          <>
            {Object.keys(errors).length ? <p className="basis-full text-xs text-bf-danger-ink">Check the fields marked above.</p> : null}
            <Button type="button" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" form={formId} variant="primary">
              Done
            </Button>
          </>
        )}
      >
        {draft ? (
          <form id={formId} onSubmit={done} noValidate className="space-y-5 p-5">
            {kind?.noHeading ? null : (
              <>
                <Field label="Heading" error={errors.heading} hint="Optional.">
                  <Input aria-label="Heading" value={draft.heading ?? ""} maxLength={L.heading} onChange={(e) => patch({ heading: e.target.value })} />
                </Field>
                <Field label="Short line under it" error={errors.intro} hint="Optional.">
                  <Input aria-label="Short line under it" value={draft.intro ?? ""} maxLength={L.intro} onChange={(e) => patch({ intro: e.target.value })} />
                </Field>
              </>
            )}
            {Form ? <Form fields={draft.fields} onChange={(fields) => patch({ fields })} errors={errors} linkOptions={linkOptions} upload={upload} /> : null}
            <Field label="Link name" error={errors.anchor} hint="Optional. With prices here, a link to /#prices jumps to this section.">
              <Input aria-label="Link name" value={draft.anchor ?? ""} maxLength={L.anchor} onChange={(e) => patch({ anchor: e.target.value.toLowerCase() })} />
            </Field>
          </form>
        ) : null}
      </SlideOver>
    </div>
  );
}
