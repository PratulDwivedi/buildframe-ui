import "server-only";

/**
 * The platform's shared rate limiter (bf_fn_rate_check): counts this call.
 * Answers 'ok', 'over', or 'unavailable' (not configured, unreachable, or an unreadable answer). The CALLER decides what
 * 'unavailable' means: a public form that guards a write should fail closed, a sign-in that must not lock people out may
 * fail open. This helper never decides it.
 */
export async function underLimit(key: string, limit: number, windowSeconds: number): Promise<"ok" | "over" | "unavailable"> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return "unavailable";
  try {
    // bf_fn_rate_check answers plain JSON, not the envelope.
    const res = await fetch(`${url}/rest/v1/rpc/bf_fn_rate_check`, {
      method: "POST",
      headers: { apikey: secret, "Content-Type": "application/json" },
      body: JSON.stringify({ p_key: key, p_limit: limit, p_window_seconds: windowSeconds }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return "unavailable";
    return ((await res.json()) as { success?: boolean }).success ? "ok" : "over";
  } catch {
    return "unavailable";
  }
}
