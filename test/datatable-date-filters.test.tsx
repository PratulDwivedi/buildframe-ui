import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable, type DataColumn } from "../src/data/DataTable";
import { DateFormatProvider } from "../src/datetime/context";

const push = vi.fn();
let search = "";
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: push, refresh: vi.fn(), back: vi.fn() }),
  usePathname: () => "/admin/orders",
  useSearchParams: () => new URLSearchParams(search),
}));

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

type Row = { id: string; name: string };
const columns: DataColumn<Row>[] = [{ key: "name", label: "Name", primary: true, render: (r) => r.name }];
const base = { columns, rows: [{ id: "1", name: "Bag" }], rowKey: (r: Row) => r.id, total: 1 };
const q = (filters: Record<string, string>) => ({ q: "", page: 1, size: 25, sort: "", dir: "asc" as const, filters });

beforeEach(() => {
  push.mockReset();
  search = "";
  window.localStorage.clear();
});

describe("DataTable date filters use the shared date field", () => {
  it("a date-range filter has no native date input; both boxes show the tenant's format", () => {
    search = "from=2026-12-01&to=2026-12-31";
    const { container } = render(
      <DateFormatProvider dateFormat="DD/MM/YYYY">
        <DataTable {...base} query={q({ from: "2026-12-01", to: "2026-12-31" })} filters={[{ param: "placed", placeholder: "Placed", type: "date-range", rangeKeys: ["from", "to"] }]} />
      </DateFormatProvider>,
    );
    expect(container.querySelector('input[type="date"]')).toBeNull();
    expect(screen.getByRole("textbox", { name: "Placed from" })).toHaveValue("01/12/2026");
    expect(screen.getByRole("textbox", { name: "Placed to" })).toHaveValue("31/12/2026");
  });

  it("typing a complete date and leaving the box puts it in the URL as yyyy-mm-dd, keeping the other end", async () => {
    search = "to=2026-12-31";
    render(
      <DateFormatProvider dateFormat="DD/MM/YYYY">
        <DataTable {...base} query={q({ to: "2026-12-31" })} filters={[{ param: "placed", placeholder: "Placed", type: "date-range", rangeKeys: ["from", "to"] }]} />
      </DateFormatProvider>,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Placed from" }), "01/12/2026");
    await userEvent.tab();
    expect(push).toHaveBeenCalled();
    const url = String(push.mock.calls.at(-1)![0]);
    expect(url).toContain("from=2026-12-01");
    expect(url).toContain("to=2026-12-31");
  });

  it("emptying a box removes its parameter", async () => {
    search = "from=2026-12-01";
    render(
      <DateFormatProvider dateFormat="DD/MM/YYYY">
        <DataTable {...base} query={q({ from: "2026-12-01" })} filters={[{ param: "placed", placeholder: "Placed", type: "date-range", rangeKeys: ["from", "to"] }]} />
      </DateFormatProvider>,
    );
    const box = screen.getByRole("textbox", { name: "Placed from" });
    await userEvent.clear(box);
    await userEvent.tab();
    const url = String(push.mock.calls.at(-1)![0]);
    expect(url).not.toContain("from=");
  });

  it("a single date filter is the shared field too", () => {
    search = "on=2026-12-01";
    const { container } = render(
      <DateFormatProvider dateFormat="DD/MM/YYYY">
        <DataTable {...base} query={q({ on: "2026-12-01" })} filters={[{ param: "on", placeholder: "Due", type: "date" }]} />
      </DateFormatProvider>,
    );
    expect(container.querySelector('input[type="date"]')).toBeNull();
    expect(screen.getByRole("textbox", { name: "Due" })).toHaveValue("01/12/2026");
  });
});
