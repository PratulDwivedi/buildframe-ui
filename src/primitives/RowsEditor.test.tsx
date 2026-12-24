import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RowsEditor } from "./RowsEditor";

describe("RowsEditor", () => {
  it("asks a phone for the column's keyboard, and only for that column", () => {
    const html = renderToStaticMarkup(
      <RowsEditor columns={[{ key: "fare", label: "Fare", inputMode: "decimal" }, { key: "name", label: "Name" }]} rows={[{ fare: "", name: "" }]} onChange={() => {}} max={2} />,
    );
    expect(html.match(/inputMode="decimal"/gi)).toHaveLength(1);
  });
});
