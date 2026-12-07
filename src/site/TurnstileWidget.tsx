"use client";

import * as React from "react";

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Api = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void; remove: (id?: string) => void };
declare global {
  interface Window {
    turnstile?: Api;
  }
}

/**
 * The Cloudflare bot check for a public form. Renders only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; without it (local work) the form
 * sends no token and the server decides (it passes locally with a warning and refuses in production).
 */
export function TurnstileWidget({ onToken, resetKey = 0 }: { onToken: (token: string | null) => void; resetKey?: number }) {
  const box = React.useRef<HTMLDivElement>(null);
  const id = React.useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  React.useEffect(() => {
    if (!siteKey || !box.current) return;
    let cancelled = false;
    const draw = () => {
      if (cancelled || !window.turnstile || !box.current || id.current) return;
      id.current = window.turnstile.render(box.current, {
        sitekey: siteKey,
        callback: (t: string) => onToken(t),
        "expired-callback": () => onToken(null),
        "error-callback": () => onToken(null),
      });
    };
    if (window.turnstile) draw();
    else {
      let s = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
      if (!s) {
        s = document.createElement("script");
        s.src = SRC;
        s.async = true;
        document.head.appendChild(s);
      }
      s.addEventListener("load", draw);
    }
    return () => {
      cancelled = true;
      if (id.current && window.turnstile) window.turnstile.remove(id.current);
      id.current = null;
    };
  }, [siteKey, onToken]);

  React.useEffect(() => {
    if (resetKey && id.current && window.turnstile) window.turnstile.reset(id.current);
  }, [resetKey]);

  return siteKey ? <div ref={box} className="min-h-[65px]" /> : null;
}
