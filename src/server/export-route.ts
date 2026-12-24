// One list download, the same in every product (app standard 7f). The product says who may download, how a download is
// recorded and what each list's columns are; this does the rest. Server only.
import { applyList, parseList, type ListSpec } from "../data/list";
import { fileResponse, type Cell, type ExportTies } from "./export";

/** The most rows one file holds. */
export const EXPORT_ROW_CAP = 5000;

/** What a list download holds. `ties` says which table column each header belongs to, so hidden columns stay out. */
export type ExportSpec<T> = { header: string[]; row: (r: T) => Cell[]; ties?: ExportTies };

type ListOpts = Parameters<typeof parseList>[1];
export type ExportContext = { sp: Record<string, string>; timeZone: string };
type Chosen<T> = { rows: T[]; error: string | null };

/** The signed in person's right to download: refused with the status to answer, or how to record this download. */
export type ExportAccess =
  | { ok: false; status: 401 | 403; error: string }
  | { ok: true; timeZone: string; record: (screen: string, filters: Record<string, string>, rows: number) => Promise<boolean> };

/**
 * The filters recorded in the audit log: everything the person chose, without the paging, sort, columns and format. The search
 * text is passed on too; the database keeps only that a search was used, never the words.
 */
export function auditFilters(sp: Record<string, string>): Record<string, string> {
  const skip = new Set(["format", "page", "size", "sort", "dir", "cols"]);
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) if (!skip.has(k) && v) out[k] = v.slice(0, 80);
  return out;
}

/** For a list the page filters itself: load every row, then keep what the screen would show for the same address. */
export function filteredList<T>(load: () => Promise<Chosen<T>>, opts: ListOpts, spec: ListSpec<T>): (ctx: ExportContext) => Promise<Chosen<T>> {
  return async (ctx) => {
    const { rows, error } = await load();
    if (error) return { rows: [], error };
    return { rows: applyList(rows, parseList(ctx.sp, opts), spec).all, error: null };
  };
}

const refuse = (error: string, status: number) => Response.json({ error }, { status });

/** The product's export function. The download is recorded BEFORE the file goes out, and one that cannot be is refused. */
export function createListExport(authorize: () => Promise<ExportAccess>) {
  return async function exportList<T>(
    request: Request,
    list: { screen: string; baseName: string; sheet: string; select: (ctx: ExportContext) => Promise<Chosen<T>>; build: (timeZone: string) => ExportSpec<T> },
  ): Promise<Response> {
    const access = await authorize();
    if (!access.ok) return refuse(access.error, access.status);
    const sp = Object.fromEntries(new URL(request.url).searchParams) as Record<string, string>;
    const { rows, error } = await list.select({ sp, timeZone: access.timeZone });
    if (error) return refuse(error, 502);
    const chosen = rows.slice(0, EXPORT_ROW_CAP);
    if (!(await access.record(list.screen, auditFilters(sp), chosen.length))) return refuse("This download could not be recorded, so it was not sent. Try again.", 403);
    const built = list.build(access.timeZone);
    return fileResponse(sp.format === "xlsx" ? "xlsx" : "csv", list.baseName, built.header, chosen.map(built.row), { sheet: list.sheet, cols: sp.cols, ties: built.ties });
  };
}
