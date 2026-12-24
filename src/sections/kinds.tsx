"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Combobox, type ComboOption } from "../combobox/Combobox";
import { PhotoList } from "../files/PhotoList";
import { Button, IconButton } from "../primitives/Button";
import { Field, Input, Textarea } from "../primitives/Field";
import { RowsEditor } from "../primitives/RowsEditor";
import { ICON_OPTIONS } from "./icons";
import { SECTION_LIMITS as L, type CardItem, type HighlightItem, type PriceItem, type Section, type SectionLink, type StatItem } from "./model";

export type SectionFormProps = {
  fields: Record<string, unknown>;
  onChange: (fields: Record<string, unknown>) => void;
  errors: Record<string, string>;
  /** The product's own pages, for the link picker. */
  linkOptions: ComboOption[];
  /** Stores one picture and answers its address. Without it no picture field is shown. */
  upload?: (file: File) => Promise<string>;
};

export type SectionKind = {
  type: string;
  label: string;
  hint?: string;
  create: () => Record<string, unknown>;
  form?: (props: SectionFormProps) => React.ReactNode;
  /** The product's own check of its own fields; the built-in types are checked by `sectionErrors`. */
  validate?: (section: Section) => Record<string, string>;
  /** The section carries its own title, so no heading or intro is asked for. */
  noHeading?: boolean;
};

function LinkField({ value, onChange, options, errors, prefix, legend }: { value?: SectionLink; onChange: (v: SectionLink) => void; options: ComboOption[]; errors: Record<string, string>; prefix: string; legend: string }) {
  const link = value ?? { label: "", href: "" };
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Field label={`${legend} words`} error={errors[`${prefix}:label`]}>
        <Input aria-label={`${legend} words`} value={link.label} maxLength={L.short} onChange={(e) => onChange({ ...link, label: e.target.value })} />
      </Field>
      <Field label={`${legend} address`} error={errors[`${prefix}:href`]}>
        <Input aria-label={`${legend} address`} value={link.href} maxLength={500} placeholder="/about or https://" onChange={(e) => onChange({ ...link, href: e.target.value })} />
      </Field>
      {options.length ? (
        <Field label="Or pick a page" className="sm:col-span-2">
          <Combobox
            aria-label={`${legend}: pick a page`}
            value=""
            clearable={false}
            placeholder="A page"
            options={options}
            onChange={(v) => {
              const o = options.find((x) => x.value === v);
              if (o) onChange({ href: o.value, label: link.label.trim() || o.label });
            }}
          />
        </Field>
      ) : null}
    </div>
  );
}

/** Rows too big for one line each (a card, a price card): add, move up and down, remove. */
function Blocks<T>({ items, onChange, max, noun, make, error, children }: { items: T[]; onChange: (v: T[]) => void; max: number; noun: string; make: () => T; error?: string; children: (item: T, i: number, patch: (p: Partial<T>) => void) => React.ReactNode }) {
  const move = (i: number, d: -1 | 1) => {
    const next = items.slice();
    [next[i], next[i + d]] = [next[i + d]!, next[i]!];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="space-y-3 rounded-lg border border-bf-line p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-semibold text-bf-muted">{`${noun} ${i + 1}`}</p>
            <div className="flex items-center gap-1">
              <IconButton type="button" icon={<ArrowUpIcon />} label={`Move ${noun.toLowerCase()} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} />
              <IconButton type="button" icon={<ArrowDownIcon />} label={`Move ${noun.toLowerCase()} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
              <IconButton type="button" icon={<Trash2Icon />} label={`Remove ${noun.toLowerCase()} ${i + 1}`} onClick={() => onChange(items.filter((_, k) => k !== i))} />
            </div>
          </div>
          {children(item, i, (p) => onChange(items.map((x, k) => (k === i ? { ...x, ...p } : x))))}
        </div>
      ))}
      {error ? <p className="text-xs text-bf-danger-ink">{error}</p> : null}
      <Button type="button" variant="secondary" size="sm" disabled={items.length >= max} onClick={() => onChange([...items, make()])}>
        <PlusIcon aria-hidden /> {`Add ${noun.toLowerCase()}`}
      </Button>
    </div>
  );
}

const itemsOf = <T,>(fields: Record<string, unknown>) => (Array.isArray(fields.items) ? (fields.items as T[]) : []);
const rowErrors = (errors: Record<string, string>) =>
  Object.fromEntries(Object.entries(errors).flatMap(([k, v]) => (k.startsWith("items:") ? [[k.slice(6), v]] : [])));

function CardsForm({ fields, onChange, errors, linkOptions, upload }: SectionFormProps) {
  return (
    <>
      <Field label="Cards in a row">
        <Combobox
          aria-label="Cards in a row"
          required
          value={String(fields.columns ?? 3)}
          options={[2, 3, 4].map((n) => ({ value: String(n), label: String(n) }))}
          onChange={(v) => onChange({ ...fields, columns: Number(v) })}
        />
      </Field>
      <Blocks<CardItem> items={itemsOf(fields)} onChange={(items) => onChange({ ...fields, items })} max={L.cards} noun="Card" make={() => ({ title: "" })} error={errors.items}>
        {(c, i, patch) => (
          <>
            <Field label="Title" error={errors[`items:${i}:title`]} required>
              <Input aria-label={`Title of card ${i + 1}`} value={c.title ?? ""} maxLength={L.title} onChange={(e) => patch({ title: e.target.value })} />
            </Field>
            <Field label="Text" error={errors[`items:${i}:text`]}>
              <Textarea aria-label={`Text of card ${i + 1}`} rows={3} value={c.text ?? ""} maxLength={L.itemText} onChange={(e) => patch({ text: e.target.value })} />
            </Field>
            <Field label="Icon" hint="Not shown when the card has a picture.">
              <Combobox aria-label={`Icon of card ${i + 1}`} value={c.icon ?? ""} options={ICON_OPTIONS} emptyLabel="No icon" onChange={(v) => patch({ icon: v || undefined })} />
            </Field>
            {upload ? (
              <Field label="Picture" hint="Say in the caption what the picture shows.">
                <PhotoList
                  items={c.picture ? [{ url: c.picture.url, caption: c.picture.alt }] : []}
                  onChange={([p]) => patch({ picture: p ? { url: p.url, alt: p.caption } : undefined })}
                  upload={upload}
                  canWrite
                  max={1}
                  hasCover={false}
                  addLabel="Add a picture"
                  emptyText="No picture."
                />
              </Field>
            ) : null}
            <LinkField legend="Link" prefix={`items:${i}:link`} value={c.link} options={linkOptions} errors={errors} onChange={(link) => patch({ link })} />
          </>
        )}
      </Blocks>
    </>
  );
}

function HighlightsForm({ fields, onChange, errors }: SectionFormProps) {
  const rows = itemsOf<HighlightItem>(fields).map((i) => ({ icon: i.icon ?? "star", title: i.title ?? "", text: i.text ?? "" }));
  return (
    <>
      <RowsEditor
        columns={[
          { key: "icon", label: "Icon", options: ICON_OPTIONS, initial: "star" },
          { key: "title", label: "Title", maxLength: L.title },
          { key: "text", label: "Text", maxLength: L.itemText, multiline: true },
        ]}
        rows={rows}
        onChange={(items) => onChange({ ...fields, items })}
        max={L.highlights}
        noun="reason"
        addLabel="Add a reason"
        errors={rowErrors(errors)}
      />
      {errors.items ? <p className="text-xs text-bf-danger-ink">{errors.items}</p> : null}
    </>
  );
}

function StatsForm({ fields, onChange, errors }: SectionFormProps) {
  const rows = itemsOf<StatItem>(fields).map((i) => ({ prefix: i.prefix ?? "", value: i.value ?? "", suffix: i.suffix ?? "", label: i.label ?? "" }));
  return (
    <>
      <RowsEditor
        columns={[
          { key: "value", label: "Number", maxLength: 12 },
          { key: "label", label: "What it counts", maxLength: L.short },
          { key: "prefix", label: "Before", maxLength: 6 },
          { key: "suffix", label: "After", maxLength: 6, placeholder: "+" },
        ]}
        rows={rows}
        onChange={(items) => onChange({ ...fields, items })}
        max={L.stats}
        noun="number"
        addLabel="Add a number"
        errors={rowErrors(errors)}
      />
      {errors.items ? <p className="text-xs text-bf-danger-ink">{errors.items}</p> : null}
    </>
  );
}

function PriceForm({ fields, onChange, errors, linkOptions }: SectionFormProps) {
  return (
    <Blocks<PriceItem> items={itemsOf(fields)} onChange={(items) => onChange({ ...fields, items })} max={L.price_cards} noun="Price card" make={() => ({ name: "" })} error={errors.items}>
      {(p, i, patch) => (
        <>
          <Field label="Name" error={errors[`items:${i}:name`]} required>
            <Input aria-label={`Name of price card ${i + 1}`} value={p.name ?? ""} maxLength={L.title} onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Price" error={errors[`items:${i}:price`]} hint="Optional.">
              <Input
                aria-label={`Price of price card ${i + 1}`}
                type="number"
                inputMode="decimal"
                min={0}
                value={p.price ?? ""}
                onChange={(e) => patch({ price: e.target.value === "" ? undefined : Number(e.target.value) })}
              />
            </Field>
            <Field label="Unit" error={errors[`items:${i}:unit`]}>
              <Input aria-label={`Unit of price card ${i + 1}`} value={p.unit ?? ""} maxLength={L.short} placeholder="per day" onChange={(e) => patch({ unit: e.target.value })} />
            </Field>
          </div>
          <Field label="Points" hint={`One on each line, up to ${L.points}.`} error={errors[`items:${i}:points`]}>
            <Textarea aria-label={`Points of price card ${i + 1}`} rows={4} value={(p.points ?? []).join("\n")} onChange={(e) => patch({ points: e.target.value === "" ? [] : e.target.value.split("\n") })} />
          </Field>
          <LinkField legend="Link" prefix={`items:${i}:link`} value={p.link} options={linkOptions} errors={errors} onChange={(link) => patch({ link })} />
        </>
      )}
    </Blocks>
  );
}

function CtaForm({ fields, onChange, errors, linkOptions }: SectionFormProps) {
  return (
    <>
      <Field label="Title" error={errors.title} required>
        <Input aria-label="Title" value={String(fields.title ?? "")} maxLength={L.title} onChange={(e) => onChange({ ...fields, title: e.target.value })} />
      </Field>
      <Field label="Text" error={errors.text}>
        <Textarea aria-label="Text" rows={3} value={String(fields.text ?? "")} maxLength={L.itemText} onChange={(e) => onChange({ ...fields, text: e.target.value })} />
      </Field>
      <LinkField legend="Button" prefix="button" value={fields.button as SectionLink | undefined} options={linkOptions} errors={errors} onChange={(button) => onChange({ ...fields, button })} />
    </>
  );
}

function TextForm({ fields, onChange, errors }: SectionFormProps) {
  return (
    <Field label="Words" error={errors.text} hint="Plain text. An empty line starts a new paragraph.">
      <Textarea aria-label="Words" rows={8} value={String(fields.text ?? "")} maxLength={L.text} onChange={(e) => onChange({ ...fields, text: e.target.value })} />
    </Field>
  );
}

export const BUILTIN_KINDS: SectionKind[] = [
  { type: "cards", label: "Cards", hint: "Services, with an icon or picture", create: () => ({ columns: 3, items: [{ title: "" }] }), form: CardsForm },
  { type: "highlights", label: "Why us", hint: "A few reasons to choose you", create: () => ({ items: [{ icon: "star", title: "", text: "" }] }), form: HighlightsForm },
  { type: "stats", label: "Numbers", hint: "Years, customers, vehicles", create: () => ({ items: [{ value: "", label: "", prefix: "", suffix: "" }] }), form: StatsForm },
  { type: "price_cards", label: "Price cards", hint: "A name, a price and what it covers", create: () => ({ items: [{ name: "" }] }), form: PriceForm },
  { type: "cta", label: "Call to action", hint: "A title and one button", create: () => ({ title: "" }), form: CtaForm, noHeading: true },
  { type: "text", label: "Text", hint: "Plain paragraphs", create: () => ({ text: "" }), form: TextForm },
];
