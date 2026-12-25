import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/buy/noida", useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));

import { SiteDrawer } from "./SiteDrawer";

afterEach(cleanup);
const groups = [[{ label: "Home", href: "/" }, { label: "Buy", href: "/buy" }], [], [{ label: "Saved", href: "/saved", count: 2 }, { label: "Partner", href: "https://example.com" }]];

describe("SiteDrawer", () => {
  it("opens with its rows, marks where you are, and skips an empty group", () => {
    render(<SiteDrawer title="Acme" groups={groups} themeKey="acme_theme" />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Buy" }).className).toContain("bg-bf-brand-bg");
    expect(screen.getByRole("link", { name: "Home" }).className).not.toContain("bg-bf-brand-bg");
    expect(screen.getByRole("link", { name: /Partner/ }).getAttribute("target")).toBe("_blank");
    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeTruthy();
  });
  it("closes when a row is chosen", () => {
    render(<SiteDrawer title="Acme" groups={groups} />);
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("link", { name: /Saved/ }));
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
