"use client";

import * as React from "react";
import type { ThemeDefault } from "./init";

/**
 * Light or dark for a page Next.js draws in the browser: a `not-found.tsx` reached by a missing address. The script of `themeInitScript` never runs
 * there, so the page would be light on a dark site. Same rule, applied before the first paint. Put it inside the not-found page.
 */
export function ThemeOnMount({ themeKey, mode = "light" }: { themeKey: string; mode?: ThemeDefault }) {
  React.useLayoutEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(themeKey);
    } catch {
      // Storage is blocked: the site's own default applies.
    }
    const byDefault = mode === "dark" || (mode === "system" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    if (saved === "dark" || (saved !== "light" && byDefault)) document.documentElement.classList.add("dark");
  }, [themeKey, mode]);
  return null;
}
