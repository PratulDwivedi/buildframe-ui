import { describe, expect, it, vi } from "vitest";
import { createListExport, filteredList, type ExportAccess } from "./export-route";

type Row = { name: string; kind: string };
const rows: Row[] = [{ name: "Asha", kind: "a" }, { name: "Ravi", kind: "b" }, { name: "=SUM(1)", kind: "a" }];
const opts = { filters: { kind: ["a", "b"] }, sorts: ["name"], defaultSort: "name", defaultDir: "asc" as const };
const spec = { search: (r: Row) => r.name, filters: { kind: (r: Row, v: string) => !v || r.kind === v }, sorts: { name: (r: Row) => r.name } };
const list = {
  screen: "people", baseName: "people", sheet: "People",
  select: filteredList(async () => ({ rows, error: null }), opts, spec),
  build: () => ({ header: ["Name", "Kind"], row: (r: Row) => [r.name, r.kind], ties: { Name: "name", Kind: "kind" } }),
};
const call = (access: ExportAccess, qs = "") => createListExport(async () => access)(new Request(`https://x.test/export${qs}`), list);

describe("createListExport", () => {
  it("answers the refusal and records nothing", async () => {
    const res = await call({ ok: false, status: 401, error: "Sign in" });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Sign in" });
  });
  it("records, then sends the rows and columns the screen shows, with formulas made safe", async () => {
    const record = vi.fn(async () => true);
    const res = await call({ ok: true, timeZone: "Asia/Kolkata", record }, "?kind=a&cols=name&page=2");
    expect(res.status).toBe(200);
    expect(record).toHaveBeenCalledWith("people", { kind: "a" }, 2);
    const text = await res.text();
    expect(text).toContain("Asha");
    expect(text).toContain("'=SUM(1)");
    expect(text).not.toContain("Ravi");
    expect(text).not.toContain("Kind");
  });
  it("sends no file when the download cannot be recorded", async () => {
    const res = await call({ ok: true, timeZone: "Asia/Kolkata", record: async () => false });
    expect(res.status).toBe(403);
    expect(res.headers.get("content-disposition")).toBeNull();
  });
});
