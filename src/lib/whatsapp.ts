// Pure parts of a "message us on WhatsApp" button (test/whatsapp.test.ts). The number itself should never sit in a page's
// HTML unless the product's link policy allows it; the usual pattern is a route that asks the database for the number and
// redirects. These helpers build that address and check the greeting the operator types.

export const GREETING_MAX = 120;

/** The chat address for a 10 digit Indian mobile number (fixed country code 91), or null when the number is not one. */
export function whatsappUrl(number: string, message: string): string | null {
  if (!/^[6-9]\d{9}$/.test(number)) return null;
  const text = message.trim();
  return `https://wa.me/91${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Why a greeting is not acceptable, or null (the database should repeat the check). */
export function greetingError(message: string): string | null {
  if (message.length > GREETING_MAX) return `The greeting can be at most ${GREETING_MAX} characters`;
  if (/[<>]/.test(message)) return "The greeting cannot contain angle brackets";
  return null;
}
