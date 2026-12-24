import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Board } from "../src/board/Board";
import { moveItem } from "../src/board/moveItem";

const columns = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress" },
  { id: "done", title: "Done" },
];
const items = [
  { id: "a", columnId: "todo", title: "Write the plan" },
  { id: "b", columnId: "doing", title: "Build the board" },
  { id: "c", columnId: "todo", title: "Check the phone" },
];
const show = (onMove = vi.fn()) =>
  render(<Board label="Sprint board" columns={columns} items={items} renderCard={(i) => <span>{i.title}</span>} cardName={(i) => i.title} onMove={onMove} />);

it("draws one named column per status with its count and its cards", () => {
  show();
  expect(screen.getByRole("group", { name: "Sprint board" })).toBeInTheDocument();
  const todo = screen.getByRole("region", { name: "To do" });
  expect(within(todo).getAllByRole("listitem")).toHaveLength(2);
  expect(within(todo).getByText("2")).toBeInTheDocument();
  expect(within(screen.getByRole("region", { name: "In progress" })).getByText("Build the board")).toBeInTheDocument();
});

it("says an empty column is empty", () => {
  show();
  expect(within(screen.getByRole("region", { name: "Done" })).getByText("No items")).toBeInTheDocument();
});

it("every card has a drag handle named after it", () => {
  show();
  expect(screen.getByRole("button", { name: /Drag Write the plan/ })).toBeInTheDocument();
});

it("on a phone the columns are chosen from a tab row, one shown at a time", async () => {
  show();
  const tabs = screen.getByRole("tablist", { name: "Columns" });
  expect(within(tabs).getAllByRole("tab").map((t) => t.textContent)).toEqual(["To do2", "In progress1", "Done0"]);
  const doing = screen.getByRole("region", { name: "In progress" });
  expect(doing.className).toMatch(/(^|\s)hidden(\s|$)/);
  await userEvent.click(within(tabs).getByRole("tab", { name: /In progress/ }));
  expect(doing.className).not.toMatch(/(^|\s)hidden(\s|$)/);
  expect(screen.getByRole("region", { name: "To do" }).className).toMatch(/(^|\s)hidden(\s|$)/);
});

it("a card's Move menu is the way to move without dragging: it lists the other columns and moves to the end of one", async () => {
  const onMove = vi.fn();
  show(onMove);
  await userEvent.click(screen.getByRole("button", { name: "Move Write the plan" }));
  const menu = screen.getByRole("menu");
  expect(within(menu).queryByRole("menuitem", { name: "To do" })).toBeNull();
  await userEvent.click(within(menu).getByRole("menuitem", { name: "In progress" }));
  expect(onMove).toHaveBeenCalledWith("a", "doing", 1, true);
});

it("moving to an empty column goes to the top of it", async () => {
  const onMove = vi.fn();
  show(onMove);
  await userEvent.click(screen.getByRole("button", { name: "Move Build the board" }));
  await userEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Done" }));
  expect(onMove).toHaveBeenCalledWith("b", "done", 0, true);
});

// ---------------------------------------------------------------- reorder by menu, stacked, read only, totals

const open = async (name: string) => {
  await userEvent.click(screen.getByRole("button", { name: `Move ${name}` }));
  return screen.getByRole("menu");
};
const names = (menu: HTMLElement) => within(menu).getAllByRole("menuitem").map((m) => m.textContent);
const three = [
  { id: "a", columnId: "todo", title: "One" },
  { id: "b", columnId: "todo", title: "Two" },
  { id: "c", columnId: "todo", title: "Three" },
];
const draw = (props: Partial<React.ComponentProps<typeof Board<(typeof three)[number]>>> = {}) =>
  render(<Board label="Board" columns={columns} items={three} renderCard={(i) => <span>{i.title}</span>} cardName={(i) => i.title} onMove={() => {}} {...props} />);

it.each([
  ["Move up", 0, false],
  ["Move down", 2, false],
  ["Move to top", 0, false],
  ["Move to bottom", 2, true],
])("the menu reorders the middle card inside its column: %s", async (label, index, atEnd) => {
  const onMove = vi.fn();
  draw({ onMove });
  await userEvent.click(within(await open("Two")).getByRole("menuitem", { name: label }));
  expect(onMove).toHaveBeenCalledWith("b", "todo", index, atEnd);
});

it("the first card is not offered a way up, the last not a way down, a lone card neither", async () => {
  draw();
  expect(names(await open("One"))).toEqual(["Move down", "Move to bottom", "In progress", "Done"]);
  await userEvent.keyboard("{Escape}");
  expect(names(await open("Three"))).toEqual(["Move up", "Move to top", "In progress", "Done"]);
});

it("read only: no drag handle and no Move menu, the cards still show", () => {
  draw({ readOnly: true });
  expect(screen.queryByRole("button", { name: /^(Drag|Move) / })).toBeNull();
  expect(screen.getByText("Two")).toBeInTheDocument();
});

it("a column's true total wins over the number of cards loaded, in the heading and the phone tab", () => {
  draw({ columns: [{ id: "todo", title: "To do", total: 205 }] });
  expect(within(screen.getByRole("region", { name: "To do" })).getByText("205")).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: /To do/ })).toHaveTextContent("205");
});

it("stacked: every section shows at once, with no phone tabs", () => {
  draw({ layout: "stack" });
  expect(screen.queryByRole("tablist")).toBeNull();
  for (const c of columns) expect(screen.getByRole("region", { name: c.title }).className).not.toMatch(/(^|\s)hidden(\s|$)/);
});

it("draws the caller's extra head and foot for a section", () => {
  draw({ renderColumnHead: (c) => <span>head {c.id}</span>, renderColumnFoot: (c) => <a href="#more">more in {c.id}</a> });
  const todo = screen.getByRole("region", { name: "To do" });
  expect(within(todo).getByText("head todo")).toBeInTheDocument();
  expect(within(todo).getByRole("link", { name: "more in todo" })).toBeInTheDocument();
});

it("tells the caller when a drag starts and ends, so it can hold a reload until then", async () => {
  const onDragChange = vi.fn();
  draw({ onDragChange });
  screen.getByRole("button", { name: "Drag One" }).focus();
  await userEvent.keyboard(" ");
  expect(onDragChange).toHaveBeenLastCalledWith(true);
  await userEvent.keyboard("{Escape}");
  expect(onDragChange).toHaveBeenLastCalledWith(false);
});

// ---------------------------------------------------------------- after a menu move, and the edges

function Live({ columns: cols = columns, start = three, ...rest }: Partial<React.ComponentProps<typeof Board<(typeof three)[number]>>> & { start?: typeof three }) {
  const [list, setList] = React.useState(start);
  return <Board label="Board" columns={cols} items={list} renderCard={(i) => <span>{i.title}</span>} cardName={(i) => i.title} onMove={(id, to, at) => setList((l) => moveItem(l, id, to, at))} {...rest} />;
}

it("a menu move to another column keeps the keyboard on the moved card and says where it went", async () => {
  render(<Live />);
  await userEvent.click(within(await open("Two")).getByRole("menuitem", { name: "Done" }));
  expect(screen.getByRole("button", { name: "Move Two" })).toHaveFocus();
  expect(screen.getByTestId("bf-board-said")).toHaveTextContent("Moved Two to Done, position 1 of 1.");
});

it("a reorder is said too", async () => {
  render(<Live />);
  await userEvent.click(within(await open("Two")).getByRole("menuitem", { name: "Move to top" }));
  expect(screen.getByRole("button", { name: "Move Two" })).toHaveFocus();
  expect(screen.getByTestId("bf-board-said")).toHaveTextContent("Moved Two to To do, position 1 of 3.");
});

it("a move the caller refuses says nothing", async () => {
  draw();
  await userEvent.click(within(await open("Two")).getByRole("menuitem", { name: "Done" }));
  expect(screen.getByTestId("bf-board-said")).toHaveTextContent("");
});

it("a board unmounted mid drag still reports the drag as over", async () => {
  const onDragChange = vi.fn();
  const view = draw({ onDragChange });
  screen.getByRole("button", { name: "Drag One" }).focus();
  await userEvent.keyboard(" ");
  view.unmount();
  expect(onDragChange).toHaveBeenLastCalledWith(false);
});

it("a board that turns read only mid drag moves nothing", async () => {
  const onMove = vi.fn();
  const board = (readOnly: boolean) => <Board label="Board" columns={columns} items={three} readOnly={readOnly} renderCard={(i) => <span>{i.title}</span>} cardName={(i) => i.title} onMove={onMove} />;
  const view = render(board(false));
  screen.getByRole("button", { name: "Drag One" }).focus();
  await userEvent.keyboard(" ");
  await new Promise((r) => setTimeout(r, 0));
  await userEvent.keyboard("{ArrowDown}");
  view.rerender(board(true));
  await userEvent.keyboard(" ");
  expect(onMove).not.toHaveBeenCalled();
});

it("the extra head sits beside the heading, not inside it", () => {
  draw({ renderColumnHead: (c) => <button type="button">Start {c.id}</button> });
  expect(screen.getByRole("heading", { name: /To do/ })).not.toContainElement(screen.getByRole("button", { name: "Start todo" }));
});

it("a long Move menu scrolls", async () => {
  draw();
  const menu = await open("Two");
  expect(within(menu).getByRole("menuitem", { name: "Done" }).parentElement!.className).toMatch(/overflow-y-auto/);
});

it("a column with a total but nothing loaded is not called empty", () => {
  draw({ columns: [{ id: "done", title: "Done", total: 40 }], items: [] });
  expect(screen.queryByText("No items")).toBeNull();
});
