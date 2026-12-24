import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Board } from "../src/board/Board";
import { moveItem } from "../src/board/moveItem";

afterEach(() => vi.useRealTimers());

const columns = [
  { id: "todo", title: "To do" },
  { id: "done", title: "Done" },
];
type Card = { id: string; columnId: string };
const three: Card[] = [
  { id: "a", columnId: "todo" },
  { id: "b", columnId: "todo" },
  { id: "c", columnId: "todo" },
];
let set: React.Dispatch<React.SetStateAction<Card[]>>;
let asked: [string, string, number] | null;
function Slow({ cols = columns }: { cols?: { id: string; title: string; total?: number }[] }) {
  const [list, setList] = React.useState(three);
  set = setList;
  return (
    <>
      <input aria-label="Elsewhere" />
      <Board label="Board" columns={cols} items={list} renderCard={(i) => <span>{i.id}</span>} cardName={(i) => i.id} onMove={(id, to, at) => (asked = [id, to, at])} />
    </>
  );
}
const choose = async (card: string, item: string) => {
  await userEvent.click(screen.getByRole("button", { name: `Move ${card}` }));
  await userEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: item }));
};
const apply = () => act(() => set((l) => moveItem(l, ...asked!)));
const said = () => screen.getByTestId("bf-board-said").textContent;

it("scrolling inside a long menu keeps the place", async () => {
  render(<Slow />);
  await userEvent.click(screen.getByRole("button", { name: "Move b" }));
  const last = within(screen.getByRole("menu")).getByRole("menuitem", { name: "Done" });
  last.focus();
  fireEvent.scroll(last.parentElement!);
  fireEvent.scroll(window);
  expect(last).toHaveFocus();
});

it("a save that lands later, after other redraws, still keeps the keyboard on the card", async () => {
  render(<Slow />);
  await choose("b", "Done");
  act(() => set((l) => [...l]));
  apply();
  expect(screen.getByRole("button", { name: "Move b" })).toHaveFocus();
  expect(said()).toBe("Moved b to Done, position 1 of 1.");
});

it("never pulls the focus out of something else the person has moved to", async () => {
  render(<Slow />);
  await choose("b", "Done");
  screen.getByRole("textbox", { name: "Elsewhere" }).focus();
  apply();
  expect(screen.getByRole("textbox", { name: "Elsewhere" })).toHaveFocus();
  expect(said()).toBe("Moved b to Done, position 1 of 1.");
});

it("a move never carried out is forgotten: a much later change neither speaks nor moves the focus", async () => {
  render(<Slow />);
  await choose("b", "Done");
  const later = Date.now() + 60_000;
  vi.spyOn(Date, "now").mockReturnValue(later);
  act(() => set((l) => [{ id: "z", columnId: "todo" }, ...l]));
  expect(said()).toBe("");
  vi.restoreAllMocks();
});

it("a drag forgets an unanswered menu move", async () => {
  render(<Slow />);
  await choose("b", "Done");
  screen.getByRole("button", { name: "Drag a" }).focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{Escape}");
  act(() => set((l) => [{ id: "z", columnId: "todo" }, ...l]));
  expect(said()).toBe("");
});

it("never says a place past the total", async () => {
  render(<Slow cols={[columns[0], { id: "done", title: "Done", total: 0 }]} />);
  await choose("b", "Done");
  apply();
  expect(said()).toBe("Moved b to Done, position 1 of 1.");
});

it("the last loaded card of a partly loaded column can still be sent to the bottom", async () => {
  render(<Slow cols={[{ id: "todo", title: "To do", total: 9 }, columns[1]]} />);
  await choose("c", "Move to bottom");
  expect(asked).toEqual(["c", "todo", 2]);
});

it("the board shows a focus ring when it has to take the focus itself", () => {
  render(<Slow />);
  expect(screen.getByRole("group", { name: "Board" }).className).toMatch(/focus-visible:ring/);
});
