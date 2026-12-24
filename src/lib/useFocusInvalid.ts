"use client";

import * as React from "react";

/** Scrolls to and focuses the first field marked `aria-invalid`, in page order. Answers whether there was one. */
export function focusFirstInvalid(root: ParentNode | null | undefined): boolean {
  const field = root?.querySelector<HTMLElement>('[aria-invalid="true"]:not([disabled])');
  if (!field) return false;
  // The middle of the screen, clear of a fixed header and a bottom bar; the focus itself must not scroll again.
  field.scrollIntoView?.({ block: "center" });
  field.focus({ preventScroll: true });
  return true;
}

/**
 * For a form that checks itself before sending: `const { ref, focusInvalid } = useFocusInvalid<HTMLFormElement>()`. Put `ref` on the form and
 * call `focusInvalid()` beside `setErrors(found)`: once the errors are drawn, the person is taken to the first of them. On a phone the button is
 * often a screen or two below the field that is wrong. `Field` marks its control invalid from its `error`.
 */
export function useFocusInvalid<T extends HTMLElement = HTMLFormElement>() {
  const ref = React.useRef<T>(null);
  const [asked, setAsked] = React.useState(0);
  React.useEffect(() => {
    if (asked) focusFirstInvalid(ref.current);
  }, [asked]);
  const focusInvalid = React.useCallback(() => setAsked((n) => n + 1), []);
  return { ref, focusInvalid };
}
