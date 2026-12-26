import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams() }));

import { Tabs } from "./Tabs";

// A row 300 wide holding three tabs of 200 each.
const items = [{ key: "a", label: "One" }, { key: "b", label: "Two" }, { key: "c", label: "Three" }];
beforeEach(() => {
  const isRow = (el: Element) => el.getAttribute("role") === "tablist" || el.tagName === "NAV";
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) { return isRow(this) ? 300 : 0; });
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) { return isRow(this) ? 600 : 0; });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (isRow(this)) return new DOMRect(0, 0, 300, 40);
    const i = this.parentElement ? [...this.parentElement.children].indexOf(this) : 0;
    return new DOMRect(i * 200 - (this.parentElement?.scrollLeft ?? 0), 0, 200, 40);
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Tabs that do not fit", () => {
  it("brings the open tab to the middle of the row, on first show and on a change", () => {
    const { rerender } = render(<Tabs label="Sections" items={items} value="b" onChange={() => {}} />);
    const row = screen.getByRole("tablist");
    expect(row.scrollLeft).toBe(150);
    rerender(<Tabs label="Sections" items={items} value="c" onChange={() => {}} />);
    expect(row.scrollLeft).toBe(350);
  });
  it("leaves the row alone when the open tab is in full view", () => {
    render(<Tabs label="Sections" items={items} value="a" onChange={() => {}} />);
    expect(screen.getByRole("tablist").scrollLeft).toBe(0);
  });
  it("says which side has more", () => {
    render(<Tabs label="Sections" items={items} value="a" onChange={() => {}} />);
    const row = screen.getByRole("tablist");
    expect(row.dataset.more).toBe("right");
    row.scrollLeft = 150; fireEvent.scroll(row);
    expect(row.dataset.more).toBe("both");
    row.scrollLeft = 300; fireEvent.scroll(row);
    expect(row.dataset.more).toBe("left");
  });
  it("does the same for a row of links", () => {
    render(<Tabs label="Pages" items={items.map((i) => ({ ...i, href: `/${i.key}` }))} value="b" />);
    expect(screen.getByRole("navigation").scrollLeft).toBe(150);
  });
});
