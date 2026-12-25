"use client";

import * as React from "react";
import { PhoneIcon } from "lucide-react";
import { whatsappUrl } from "../lib/whatsapp";
import { buttonClass } from "../primitives/Button";
import { WhatsAppIcon } from "./WhatsAppIcon";

/**
 * Call or WhatsApp the person on a console row or page: icons in a list (`DataTable`'s `actions`), words with `words`. `phone` is a 10 digit Indian mobile
 * number, as the lead forms store it; anything else (a deleted person, a number from elsewhere) draws nothing. A server page may use it too.
 */
export function ContactButtons({ name, phone, words = false }: { name: string; phone: string | null | undefined; words?: boolean }) {
  const whatsapp = phone ? whatsappUrl(phone, "") : null;
  if (!whatsapp) return null;
  const look = buttonClass(words ? { size: "md" } : { variant: "ghost", size: "icon-sm" });
  return (
    <span className={`inline-flex ${words ? "flex-wrap gap-2" : ""}`}>
      <a href={`tel:+91${phone}`} aria-label={`Call ${name}`} title={`Call ${name}`} className={look}>
        <PhoneIcon aria-hidden />
        {words ? "Call" : null}
      </a>
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${name}`} title={`WhatsApp ${name}`} className={look}>
        <WhatsAppIcon />
        {words ? "WhatsApp" : null}
      </a>
    </span>
  );
}
