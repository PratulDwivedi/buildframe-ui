import { createHash } from "node:crypto";

/** The visitor's address from the proxy headers: the first entry of x-forwarded-for, else x-real-ip, else null. */
export function clientIp(h: Headers): string | null {
  const first = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return first || h.get("x-real-ip") || null;
}

/** A short one-way name for a visitor (a rate limit key); the address itself is never kept. */
export function visitorKey(ip: string | null): string {
  return ip ? createHash("sha256").update(ip).digest("hex").slice(0, 16) : "unknown";
}
