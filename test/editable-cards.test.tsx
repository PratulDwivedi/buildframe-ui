import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EditableCards } from "../src/lists/EditableCards";

type Item = { code: string; name: string };
const ITEMS: Item[] = [
  { code: "a", name: "Item A" },
  { code: "b", name: "Item B" },
  { code: "c", name: "Item C" },
];

function setup(over: Partial<React.ComponentProps<typeof EditableCards<Item>>> = {}) {
  const props = {
    items: ITEMS,
    rowKey: (i: Item) => i.code,
    nameOf: (i: Item) => i.name,
    children: (i: Item) => <p>{i.name} body</p>,
    onChange: vi.fn(),
    onOpen: vi.fn(),
    onNew: vi.fn(),
    canWrite: true,
    max: 5,
    newLabel: "New item",
    emptyText: "No items yet.",
    label: "Items",
    ...over,
  };
  render(<EditableCards<Item> {...props} />);
  return props;
}

describe("EditableCards", () => {
  it("shows the empty text when there are no items", () => {
    setup({ items: [] });
    expect(screen.getByText("No items yet.")).toBeInTheDocument();
  });

  it("renders the caller's card body inside a labelled section", () => {
    setup();
    expect(screen.getByRole("region", { name: "Items" })).toBeInTheDocument();
    expect(screen.getByText("Item B body")).toBeInTheDocument();
    expect(screen.queryByText("No items yet.")).toBeNull();
  });

  it("opens a row", async () => {
    const p = setup();
    await userEvent.click(screen.getByRole("button", { name: "Open Item B" }));
    expect(p.onOpen).toHaveBeenCalledWith(1);
  });

  it("removes a row", async () => {
    const p = setup();
    await userEvent.click(screen.getByRole("button", { name: "Remove Item B" }));
    expect(p.onChange).toHaveBeenCalledWith([ITEMS[0], ITEMS[2]]);
  });

  it("shows Move buttons only when reorder is on, and disables the edges", () => {
    setup({ reorder: true });
    expect(screen.getByRole("button", { name: "Move Item A up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Item A down" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Move Item C down" })).toBeDisabled();
  });

  it("hides Move buttons without reorder", () => {
    setup();
    expect(screen.queryByRole("button", { name: /Move Item A/ })).toBeNull();
  });

  it("moves a row down and up by swapping neighbours", async () => {
    const p = setup({ reorder: true });
    await userEvent.click(screen.getByRole("button", { name: "Move Item A down" }));
    expect(p.onChange).toHaveBeenLastCalledWith([ITEMS[1], ITEMS[0], ITEMS[2]]);
    await userEvent.click(screen.getByRole("button", { name: "Move Item C up" }));
    expect(p.onChange).toHaveBeenLastCalledWith([ITEMS[0], ITEMS[2], ITEMS[1]]);
    expect(ITEMS.map((i) => i.code)).toEqual(["a", "b", "c"]);
  });

  it("shows Copy only with onCopy, and disables it at max", async () => {
    const onCopy = vi.fn();
    setup({ onCopy, max: 3 });
    const copy = screen.getByRole("button", { name: "Copy Item A as a new version" });
    expect(copy).toBeDisabled();
    expect(onCopy).not.toHaveBeenCalled();
  });

  it("copies a row when below max", async () => {
    const onCopy = vi.fn();
    setup({ onCopy });
    await userEvent.click(screen.getByRole("button", { name: "Copy Item C as a new version" }));
    expect(onCopy).toHaveBeenCalledWith(2);
  });

  it("hides Copy when onCopy is not given", () => {
    setup();
    expect(screen.queryByRole("button", { name: /Copy/ })).toBeNull();
  });

  it("adds a row with the New button, which is disabled at max", async () => {
    const p = setup();
    await userEvent.click(screen.getByRole("button", { name: "New item" }));
    expect(p.onNew).toHaveBeenCalledTimes(1);
  });

  it("disables New at max", () => {
    setup({ max: 3 });
    expect(screen.getByRole("button", { name: "New item" })).toBeDisabled();
  });

  it("is read only without canWrite: only Open remains", () => {
    setup({ canWrite: false, reorder: true, onCopy: vi.fn() });
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Open Item A", "Open Item B", "Open Item C"]);
  });
});
