import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "./DataTable";
import { parseList } from "./list";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }), usePathname: () => "/x", useSearchParams: () => new URLSearchParams() }));

const props = { columns: [{ key: "n", label: "Name", render: (r: { n: string }) => r.n }], rows: [{ n: "Acme" }], rowKey: (r: { n: string }) => r.n, total: 1, query: parseList({}, { sorts: [], defaultSort: "" }), paged: false, refresh: false, savedViews: false, searchPlaceholder: null };

describe("DataTable toolbar", () => {
  it("is there by default and gone with toolbar={false}, the rows staying", () => {
    const { unmount } = render(<DataTable {...props} />);
    expect(screen.getByRole("button", { name: /display|view/i })).toBeTruthy();
    unmount();
    render(<DataTable {...props} toolbar={false} />);
    expect(screen.queryByRole("button", { name: /display|view/i })).toBeNull();
    expect(screen.getAllByText("Acme").length).toBeGreaterThan(0);
  });
});
