"use client";

import * as React from "react";
import { PhoneIcon } from "lucide-react";
import { dialDigits } from "../lib/whatsapp";
import { buttonClass } from "../primitives/Button";
import { WhatsAppIcon } from "./WhatsAppIcon";

/**
 * Call or WhatsApp the person on a console row or page: icons in a list (`DataTable`'s `actions`), words with `words`. `phone` is a 10 digit Indian mobile
 * number or any number with its country code ("+44 ..."); an Indian landline with its area code ("0512-2551074") gets Call only; anything else (a deleted person, a number that cannot be dialled) draws nothing. A server page may use it too.
 */
export function ContactButtons({ name, phone, words = false }: { name: string; phone: string | null | undefined; words?: boolean }) {
  const digits = dialDigits(phone);
  const landline = digits ? null : /^0\d{9,10}$/.exec((phone ?? "").replace(/[\s().-]/g, ""))?.[0];
  if (!digits && !landline) return null;
  const look = buttonClass(words ? { size: "md" } : { variant: "ghost", size: "icon-sm" });
  return (
    <span className={`inline-flex ${words ? "flex-wrap gap-2" : ""}`}>
      <a href={digits ? `tel:+${digits}` : `tel:${landline}`} aria-label={`Call ${name}`} title={`Call ${name}`} className={look}>
        <PhoneIcon aria-hidden />
        {words ? "Call" : null}
      </a>
      {digits && <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${name}`} title={`WhatsApp ${name}`} className={look}>
        <WhatsAppIcon />
        {words ? "WhatsApp" : null}
      </a>}
    </span>
  );
}
