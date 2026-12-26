import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams() }));

import { AppShell } from "./AppShell";
import { BottomActions, PageActions, PageHeader } from "./page-header";

afterEach(cleanup);

const buttons = (
  <BottomActions>
    <a href="/list">Cancel</a>
    <button type="submit" form="f">Save</button>
  </BottomActions>
);

describe("BottomActions", () => {
  it("draws the buttons once for the header and once in the phone bar under the page", () => {
    const { container } = render(
      <AppShell brand={{ logo: null, name: "Acme", href: "/" }} nav={[]} user={{ name: "Asha", email: null }} onSignOut={() => {}}>
        <PageHeader title="New booking" />
        <PageActions>{buttons}</PageActions>
        <form id="f" />
      </AppShell>,
    );
    const bar = container.querySelector("[data-bf-bottom-bar]")!;
    const saves = screen.getAllByText("Save");
    expect(saves).toHaveLength(2);
    expect(saves.filter((b) => bar.contains(b))).toHaveLength(1);
    expect(saves.filter((b) => b.closest("header") && b.closest(".max-sm\\:hidden"))).toHaveLength(1);
    expect(saves.every((b) => (b as HTMLButtonElement).form?.id === "f")).toBe(true);
    expect(container.querySelector("main")!.contains(bar)).toBe(false);
  });

  it("the shell's phone tabs end with Menu, which opens the sidebar", () => {
    render(
      <AppShell brand={{ logo: null, name: "Acme", href: "/" }} nav={[]} user={{ name: "Asha", email: null }} onSignOut={() => {}} phoneTabs={[{ label: "Bookings", href: "/b", icon: null }]}>
        <p />
      </AppShell>,
    );
    const bar = screen.getByRole("navigation", { name: "Main" });
    expect([...bar.querySelectorAll("li")].map((l) => l.textContent)).toEqual(["Bookings", "Menu"]);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByRole("complementary", { name: "Navigation" }).className).toContain(" translate-x-0");
  });

  it("still gives a phone its buttons outside a shell", () => {
    const { container } = render(buttons);
    expect(container.querySelector("[data-bf-bottom-bar] button")).not.toBeNull();
  });
});
