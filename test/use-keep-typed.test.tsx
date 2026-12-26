import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Combobox, DateField, useKeepTyped } from "../src";

type State = { error: string | null };
const sent: Record<string, FormDataEntryValue>[] = [];

function Form({ answer, keep }: { answer: () => State; keep: boolean }) {
  const [state, formAction, pending] = React.useActionState<State, FormData>(async (_prev, data) => {
    sent.push(Object.fromEntries(data));
    return answer();
  }, { error: null });
  const kept = useKeepTyped(formAction, state, Boolean(state.error));
  const [paid, setPaid] = React.useState(false);
  return (
    <form {...(keep ? kept : { action: formAction })}>
      {state.error && <p role="alert">{state.error}</p>}
      <input aria-label="Name" name="name" defaultValue="Saved name" />
      <textarea aria-label="Notes" name="notes" />
      <input aria-label="AC" type="checkbox" name="ac" />
      <input aria-label="Paid" type="checkbox" name="paid" checked={paid} onChange={(e) => setPaid(e.target.checked)} />
      <Combobox name="city" defaultValue="" options={[{ value: "knp", label: "Kanpur" }]} />
      <DateField name="from" defaultValue="" />
      <button name="mode" value="draft" disabled={pending}>Save</button>
    </form>
  );
}

const box = (name: string) => screen.getByLabelText(name) as HTMLInputElement;

async function fillAndSave() {
  fireEvent.change(box("Name"), { target: { value: "Typed name" } });
  fireEvent.change(box("Notes"), { target: { value: "Typed notes" } });
  fireEvent.click(box("AC"));
  fireEvent.click(box("Paid"));
  await act(async () => { fireEvent.click(screen.getByText("Save")); });
}

beforeEach(() => { sent.length = 0; });

test("a refused save keeps text and ticks, also ticks held in state", async () => {
  render(<Form keep answer={() => ({ error: "That name is taken" })} />);
  await fillAndSave();
  expect(screen.getByRole("alert")).toHaveTextContent("That name is taken");
  expect([box("Name").value, box("Notes").value, box("AC").checked, box("Paid").checked]).toEqual(["Typed name", "Typed notes", true, true]);

  await act(async () => { fireEvent.click(screen.getByText("Save")); });
  expect(sent).toHaveLength(2);
  expect(sent[1]).toEqual(sent[0]);
  expect(sent[1]).toMatchObject({ name: "Typed name", notes: "Typed notes", ac: "on", paid: "on", mode: "draft" });
});

test("a good save empties the form, also after a refusal", async () => {
  let error: string | null = "No";
  render(<Form keep answer={() => ({ error })} />);
  await fillAndSave();
  error = null;
  await act(async () => { fireEvent.click(screen.getByText("Save")); });
  expect([box("Name").value, box("Notes").value, box("AC").checked]).toEqual(["Saved name", "", false]);
});

test("without it React empties the form on a refusal", async () => {
  render(<Form keep={false} answer={() => ({ error: "No" })} />);
  await fillAndSave();
  expect([box("Name").value, box("Notes").value]).toEqual(["Saved name", ""]);
});

test("a second button with its own action runs that action, not the save", async () => {
  const save = vi.fn();
  const remove = vi.fn();
  function TwoButtons() {
    const kept = useKeepTyped(save, null, false);
    return (
      <form {...kept}>
        <input name="code" defaultValue="abc" />
        <button formAction={remove}>Delete</button>
        <button>Save</button>
      </form>
    );
  }
  render(<TwoButtons />);
  await act(async () => { fireEvent.click(screen.getByText("Delete")); });
  expect(remove).toHaveBeenCalledTimes(1);
  expect(save).not.toHaveBeenCalled();
  await act(async () => { fireEvent.click(screen.getByText("Save")); });
  expect(save).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledTimes(1);
});
