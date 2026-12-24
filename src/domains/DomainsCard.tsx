import * as React from "react";
import { ButtonLink } from "../primitives/Button";

/** Where a person manages their own web addresses: the Domains page of their Buildframe account (one page for every product). */
export const DOMAINS_URL = "https://account.buildframe.tech/admin/domains";

/** Who may see the card: the right `<productCode>.domains:read` (the database gives it to the owner role only). */
export const mayOpenDomains = (scopes: string[], productCode: string) => scopes.includes(`${productCode}.domains:read`);

/**
 * A settings card: the address visitors use now, and the way to add the customer's own. Adding, checking and choosing the main
 * address all happen on the account's Domains page, so the card only points there. `address` is the host the page is served on;
 * `url` overrides the Domains page (for a test or a staging account).
 */
export function DomainsCard({ address, url = DOMAINS_URL }: { address: string; url?: string }) {
  return (
    <section className="min-w-0 space-y-4 rounded-xl border border-bf-line bg-bf-surface p-5">
      <h2 className="text-base font-semibold">Your own web address</h2>
      <p className="text-sm text-bf-copy">
        Your website answers on <span className="font-medium text-bf-ink">{address}</span>. You can also use your own address, such as www.yourbusiness.in.
        Add it in your Buildframe account: we connect it, show you the records to create where you bought the address, and you choose which address is the main one.
      </p>
      <div className="flex flex-wrap gap-2">
        <ButtonLink href={url} variant="secondary" target="_blank" rel="noopener">Open Domains</ButtonLink>
      </div>
    </section>
  );
}
