import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ListPager } from "./ListPager";

const at = (page: number, pages: number) => renderToStaticMarkup(<ListPager page={page} pages={pages} href={(n) => (n === 1 ? "/routes" : `/routes?page=${n}`)} />);

describe("ListPager", () => {
  it("draws nothing for one page or none", () => {
    expect(at(1, 1)).toBe("");
    expect(at(1, 0)).toBe("");
  });
  it("links to both neighbours, page 1 by its plain address", () => {
    const html = at(2, 3);
    expect(html).toContain('href="/routes"');
    expect(html).toContain('href="/routes?page=3"');
    expect(html).toContain("Page 2 of 3");
  });
  it("has no link past either end", () => {
    expect(at(1, 2)).not.toContain("Previous");
    expect(at(2, 2)).not.toContain("Next");
  });
});
