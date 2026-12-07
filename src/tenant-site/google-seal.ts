import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * What travels in the address between a tenant's host, Google and the relay host: encrypted and authenticated, so whoever
 * controls a tenant's domain can neither read it, change it nor point it elsewhere. `state` goes out to Google and carries
 * the handshake values; `ticket` comes back from the relay and carries Google's identity token. Each is sealed under its own
 * key, names ONE host and expires.
 *
 * The key label is `<productCode>-google-<kind>` (derived from the identity, never typed): a product that adopts the kit
 * keeps the exact keys it had, so a sign-in started just before a deploy still completes after it.
 */
export const STATE_SECONDS = 600;
export const TICKET_SECONDS = 60;

export type GoogleState = { host: string; bind: string; verifier: string; nonce: string };
export type GoogleTicket = { host: string; bind: string; idToken: string; nonce: string };
type Kinds = { state: GoogleState; ticket: GoogleTicket };

const FIELDS: { [K in keyof Kinds]: (keyof Kinds[K])[] } = {
  state: ["host", "bind", "verifier", "nonce"],
  ticket: ["host", "bind", "idToken", "nonce"],
};
const LIFE = { state: STATE_SECONDS, ticket: TICKET_SECONDS };

/** A host name with an optional port, and nothing that could turn it into another address. */
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)*(:\d{1,5})?$/;

/** What ties a state and its ticket to the one browser holding the random value in its cookie. */
export const bindingOf = (browserSecret: string) => createHash("sha256").update(browserSecret).digest("base64url");

export function googleSeal(id: { productCode: string }) {
  const keyFor = (kind: string, secret: string) => createHash("sha256").update(`${id.productCode}-google-${kind}:${secret}`).digest();

  function seal<K extends keyof Kinds>(kind: K, value: Kinds[K], secret: string, nowSeconds: number): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", keyFor(kind, secret), iv);
    const body = Buffer.concat([cipher.update(JSON.stringify({ ...value, exp: nowSeconds + LIFE[kind] }), "utf8"), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
  }

  /** The value, or null for anything not sealed by us as this kind, expired or malformed. */
  function open<K extends keyof Kinds>(kind: K, sealed: string | null | undefined, secret: string, nowSeconds: number): Kinds[K] | null {
    if (!secret || !sealed) return null;
    try {
      const raw = Buffer.from(sealed, "base64url");
      // Re-encoding must give the same text, so nothing can be appended or padded.
      if (raw.length <= 28 || raw.toString("base64url") !== sealed) return null;
      const decipher = createDecipheriv("aes-256-gcm", keyFor(kind, secret), raw.subarray(0, 12), { authTagLength: 16 });
      decipher.setAuthTag(raw.subarray(12, 28));
      const value = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
      const complete = FIELDS[kind].every((f) => typeof value[f as string] === "string" && value[f as string]);
      return complete && typeof value.exp === "number" && value.exp >= nowSeconds && HOST.test(value.host) ? (value as Kinds[K]) : null;
    } catch {
      return null;
    }
  }

  return { seal, open, bindingOf, STATE_SECONDS, TICKET_SECONDS };
}
