import "server-only";

/**
 * Proves a public form was sent by a person, over Cloudflare Turnstile's REST API. Two environment variables:
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY (the widget, in the browser) and TURNSTILE_SECRET_KEY (server only).
 * Fails CLOSED in production when the secret is missing, so a lost variable cannot silently remove the protection.
 * Locally it passes with a warning.
 */
export type TurnstileResult = { ok: true; skipped?: boolean } | { ok: false; reason: string; codes: string[] };

const ENDPOINT = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const DEFAULT_UNAVAILABLE = "This form is temporarily unavailable. Please try again later";

export function turnstileMessage(codes: string[]): string {
  if (codes.includes("missing-input-response")) return "Complete the check on the form, then try again";
  if (codes.includes("timeout-or-duplicate")) return "That check has expired. Tick it again and resubmit";
  if (codes.includes("invalid-input-response")) return "That check could not be verified. Tick it again and resubmit";
  return "We could not verify this just now. Try again in a minute";
}

/** `unavailableMessage` is what a visitor reads when the secret is missing in production (the product's own words). */
export async function verifyTurnstile(opts: { token: string | null; ip?: string | null; unavailableMessage?: string }): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, reason: opts.unavailableMessage ?? DEFAULT_UNAVAILABLE, codes: ["not-configured"] };
    }
    console.warn("[turnstile] TURNSTILE_SECRET_KEY is not set: forms are UNPROTECTED in this environment");
    return { ok: true, skipped: true };
  }
  if (!opts.token) return { ok: false, reason: turnstileMessage(["missing-input-response"]), codes: ["missing-input-response"] };
  try {
    const body = new URLSearchParams({ secret, response: opts.token });
    if (opts.ip) body.set("remoteip", opts.ip);
    const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return { ok: false, reason: turnstileMessage([]), codes: [`http-${res.status}`] };
    const json = (await res.json().catch(() => null)) as { success?: boolean; "error-codes"?: string[] } | null;
    if (!json?.success) {
      const codes = json?.["error-codes"] ?? ["no-response"];
      return { ok: false, reason: turnstileMessage(codes), codes };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: turnstileMessage([]), codes: [e instanceof Error ? e.message : "unknown"] };
  }
}
