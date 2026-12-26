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

/**
 * A phone number as people type it, as the digits with the country code ("+91 98765 43210" and "9876543210" are both 919876543210), or null when it
 * cannot be dialled as it is. Without a "+" only a 10 digit Indian mobile number is taken, also with 0 or 91 in front: any other country is a guess.
 */
export function dialDigits(phone: string | null | undefined): string | null {
  const typed = (phone ?? "").replace(/[\s().-]/g, "");
  if (/^\+[1-9]\d{7,14}$/.test(typed)) return typed.slice(1);
  const indian = /^(?:0|91)?([6-9]\d{9})$/.exec(typed);
  return indian ? `91${indian[1]}` : null;
}

/** Why a greeting is not acceptable, or null (the database should repeat the check). */
export function greetingError(message: string): string | null {
  if (message.length > GREETING_MAX) return `The greeting can be at most ${GREETING_MAX} characters`;
  if (/[<>]/.test(message)) return "The greeting cannot contain angle brackets";
  return null;
}
