"use client";

import * as React from "react";

/**
 * Keeps what a person typed when a save is refused.
 *
 * React empties a form after its action, also when the server said no, so everything had to be typed again. A good save still empties the
 * form (or shows the saved record), as before.
 *
 *   const [state, formAction, pending] = useActionState(saveCustomer, { error: null });
 *   const kept = useKeepTyped(formAction, state, Boolean(state.error));
 *   <form id="customer-form" {...kept}>
 *
 * A button with its own `formAction` (a Delete in the same form) runs that action, not this one.
 *
 * `action` stays on the form for a submit before the page is ready; after that `onSubmit` takes over. Leave password forms on a plain
 * `action`: they should empty.
 */
export function useKeepTyped(formAction: (data: FormData) => void, state: unknown, refused: boolean) {
  const sent = React.useRef<HTMLFormElement | null>(null);

  React.useEffect(() => {
    const form = sent.current;
    sent.current = null;
    if (form && !refused) form.reset();
    // Only a new answer counts: `refused` belongs to `state`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    if (submitter?.hasAttribute("formaction")) return;
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form, submitter);
    sent.current = form;
    React.startTransition(() => formAction(data));
  };

  return { action: formAction, onSubmit };
}
