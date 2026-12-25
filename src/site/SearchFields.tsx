import * as React from "react";
import { Field, Input, Textarea } from "../primitives/Field";

/** What a search result shows for one page, in the owner's own words. Blank means the product writes it. */
export type SearchWords = { title: string; description: string };
export const SEARCH_LIMITS = { title: 70, description: 170 } as const;

/** "Search title" and "Search description", for the form of anything that has a public page. The product draws the card or heading around them. */
export function SearchFields({ id, value, onChange, disabled, titleHint = "Optional. Blank uses the title.", descriptionHint = "Optional. One or two sentences." }: { id: string; value: SearchWords; onChange: (value: SearchWords) => void; disabled?: boolean; titleHint?: string; descriptionHint?: string }) {
  return (
    <>
      <Field label="Search title" htmlFor={`${id}-seo-title`} hint={titleHint}>
        <Input id={`${id}-seo-title`} value={value.title} maxLength={SEARCH_LIMITS.title} disabled={disabled} onChange={(e) => onChange({ ...value, title: e.target.value })} />
      </Field>
      <Field label="Search description" htmlFor={`${id}-seo-desc`} hint={descriptionHint}>
        <Textarea id={`${id}-seo-desc`} rows={3} value={value.description} maxLength={SEARCH_LIMITS.description} disabled={disabled} onChange={(e) => onChange({ ...value, description: e.target.value })} />
      </Field>
    </>
  );
}
