import { render, screen, fireEvent, act } from "@testing-library/react";
import { ConfirmDialog, useConfirm } from "../src/overlay/ConfirmDialog";

function setup(props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(<ConfirmDialog open title="Delete this banner?" message="It cannot be brought back." onConfirm={onConfirm} onCancel={onCancel} {...props} />);
  return { onConfirm, onCancel };
}

it("renders nothing while closed", () => {
  setup({ open: false });
  expect(screen.queryByRole("alertdialog")).toBeNull();
});

it("is an alert dialog named by its title and described by its message", () => {
  setup();
  const d = screen.getByRole("alertdialog");
  expect(d.getAttribute("aria-modal")).toBe("true");
  expect(screen.getByRole("alertdialog", { name: "Delete this banner?" })).toBe(d);
  expect(d.getAttribute("aria-describedby")).toBeTruthy();
  expect(d.textContent).toContain("It cannot be brought back.");
});

it("confirm and cancel call their own handler", () => {
  const { onConfirm, onCancel } = setup({ confirmLabel: "Delete" });
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(onConfirm).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
});

it("Escape and a click outside cancel; a click inside does not", () => {
  const { onCancel } = setup();
  fireEvent.click(screen.getByRole("alertdialog"));
  expect(onCancel).not.toHaveBeenCalled();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(onCancel).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByTestId("confirm-backdrop"));
  expect(onCancel).toHaveBeenCalledTimes(2);
});

it("while pending, neither button works and Escape does not cancel", () => {
  const { onConfirm, onCancel } = setup({ pending: true });
  expect((screen.getByRole("button", { name: "Cancel" }) as HTMLButtonElement).disabled).toBe(true);
  expect((screen.getByRole("button", { name: "Confirm" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.keyDown(window, { key: "Escape" });
  expect(onCancel).not.toHaveBeenCalled();
  expect(onConfirm).not.toHaveBeenCalled();
});

it("focus starts on Cancel for a danger action, on Confirm otherwise", () => {
  const { unmount } = render(<ConfirmDialog open tone="danger" title="t" onConfirm={() => {}} onCancel={() => {}} />);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  unmount();
  render(<ConfirmDialog open title="t" onConfirm={() => {}} onCancel={() => {}} />);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Confirm" }));
});

it("Tab stays inside the dialog", () => {
  setup();
  const confirm = screen.getByRole("button", { name: "Confirm" });
  confirm.focus();
  fireEvent.keyDown(window, { key: "Tab" });
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
});

function Harness({ result }: { result: (v: boolean) => void }) {
  const { confirm, dialog } = useConfirm();
  return (
    <>
      <button onClick={async () => result(await confirm({ title: "Sure?", confirmLabel: "Yes" }))}>ask</button>
      {dialog}
    </>
  );
}

it("useConfirm resolves true on confirm and false on cancel, like window.confirm", async () => {
  const result = vi.fn();
  render(<Harness result={result} />);
  fireEvent.click(screen.getByText("ask"));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Yes" })); });
  expect(result).toHaveBeenLastCalledWith(true);
  expect(screen.queryByRole("alertdialog")).toBeNull();
  fireEvent.click(screen.getByText("ask"));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Cancel" })); });
  expect(result).toHaveBeenLastCalledWith(false);
});
