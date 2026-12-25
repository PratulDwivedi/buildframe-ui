import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/rent/noida" }));

import { SiteTabBar } from "./SiteTabBar";

afterEach(cleanup);

describe("SiteTabBar", () => {
  it("marks where you are, by its own address or one it stands for, and never Home everywhere", () => {
    render(<SiteTabBar items={[{ label: "Home", href: "/", icon: null }, { label: "Search", href: "/buy", match: ["/rent"], icon: null }, { label: "Saved", href: "/saved", icon: null, count: 3 }]} />);
    expect(screen.getByRole("link", { name: "Search" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
    expect(screen.getByRole("link", { name: /Saved/ }).textContent).toBe("3Saved");
  });
  it("opens a plain link as it is, in a new tab when asked", () => {
    render(<SiteTabBar items={[{ label: "Call", href: "tel:+919800000000", icon: null, plain: true }, { label: "WhatsApp", href: "/go/whatsapp", icon: null, plain: true, newTab: true, count: 0 }]} />);
    expect(screen.getByRole("link", { name: "Call" }).getAttribute("target")).toBeNull();
    const w = screen.getByRole("link", { name: "WhatsApp" });
    expect(w.getAttribute("target")).toBe("_blank");
    expect(w.getAttribute("rel")).toContain("nofollow");
    expect(w.textContent).toBe("WhatsApp");
  });
  it("is a button without an address, and is marked when told, not by the address", async () => {
    const open = vi.fn();
    render(<SiteTabBar items={[{ label: "Rent", href: "/rent", icon: null, active: false }, { label: "Cart", name: "Cart, 2 items", icon: null, raised: true, count: 2, onClick: open }]} />);
    expect(screen.getByRole("link", { name: "Rent" }).getAttribute("aria-current")).toBeNull();
    screen.getByRole("button", { name: "Cart, 2 items" }).click();
    expect(open).toHaveBeenCalledOnce();
  });
});
