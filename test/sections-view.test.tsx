import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SectionList } from "../src/sections/SectionList";
import { SectionsEditor } from "../src/sections/SectionsEditor";
import type { Section } from "../src/sections/model";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));

const list: Section[] = [
  { id: "a", type: "stats", heading: "Our numbers", fields: { items: [{ value: "12", suffix: "+", label: "Cars" }] } },
  { id: "b", type: "text", hidden: true, fields: { text: "Hidden words" } },
  { id: "c", type: "price_cards", anchor: "prices", fields: { items: [{ name: "Day hire", price: 500, unit: "per day", points: ["Driver included"] }] } },
  { id: "d", type: "reviews", fields: { count: 3 } },
  { id: "e", type: "faqs", fields: {} },
];

describe("SectionList", () => {
  it("draws what is shown, in order, and asks the product for its own types", () => {
    const { container } = render(<SectionList sections={list} money={(n) => `Rs ${n}`} custom={{ reviews: () => <p>Review block</p>, faqs: () => null }} />);
    expect(screen.getByRole("heading", { name: "Our numbers" })).toBeInTheDocument();
    expect(screen.queryByText("Hidden words")).not.toBeInTheDocument();
    expect(screen.getByText("Rs 500")).toBeInTheDocument();
    expect(screen.getByText("Review block")).toBeInTheDocument();
    expect(container.querySelector("#prices")).not.toBeNull();
    expect(container.querySelectorAll("section")).toHaveLength(3);
  });
  it("draws nothing for an empty list", () => {
    expect(render(<SectionList sections={[]} />).container).toBeEmptyDOMElement();
  });
});

function Harness({ start = list.slice(0, 2), onOuterSubmit = () => {}, seen = (_: Section[]) => {}, disabled = false }) {
  const [value, setValue] = React.useState<Section[]>(start);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onOuterSubmit(); }}>
      <SectionsEditor value={value} disabled={disabled} onChange={(v) => { seen(v); setValue(v); }} />
    </form>
  );
}

describe("SectionsEditor", () => {
  it("moves and hides a section", () => {
    const seen = vi.fn();
    render(<Harness seen={seen} />);
    fireEvent.click(screen.getByRole("button", { name: "Move section 2 up" }));
    expect(seen.mock.lastCall![0].map((s: Section) => s.id)).toEqual(["b", "a"]);
    fireEvent.click(screen.getByRole("button", { name: "Show section 1" }));
    expect(seen.mock.lastCall![0][0].hidden).toBeUndefined();
  });

  it("removes only after the person confirms", async () => {
    const seen = vi.fn();
    render(<Harness seen={seen} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove section 1" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(seen).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Remove" }));
    await vi.waitFor(() => expect(seen.mock.lastCall![0].map((s: Section) => s.id)).toEqual(["b"]));
  });

  it("edits a section in the panel without submitting the form around the editor", async () => {
    const seen = vi.fn();
    const outer = vi.fn();
    render(<Harness seen={seen} onOuterSubmit={outer} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit section 1" }));
    const panel = await screen.findByRole("dialog");
    fireEvent.change(within(panel).getByLabelText("Heading"), { target: { value: "In numbers" } });
    fireEvent.click(within(panel).getByRole("button", { name: "Done" }));
    expect(seen.mock.lastCall![0][0].heading).toBe("In numbers");
    expect(outer).not.toHaveBeenCalled();
  });

  it("keeps the panel open and says what is wrong", async () => {
    const seen = vi.fn();
    render(<Harness seen={seen} start={[{ id: "t", type: "text", fields: { text: "a" } }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit section 1" }));
    const panel = await screen.findByRole("dialog");
    fireEvent.change(within(panel).getByLabelText("Words"), { target: { value: "" } });
    fireEvent.click(within(panel).getByRole("button", { name: "Done" }));
    expect(within(panel).getByText("Write something, up to 2000 characters, without angle brackets")).toBeInTheDocument();
    expect(seen).not.toHaveBeenCalled();
  });

  it("offers no changes to a person who may only read", () => {
    render(<Harness disabled />);
    expect(screen.queryByRole("button", { name: /section/ })).not.toBeInTheDocument();
  });
});
