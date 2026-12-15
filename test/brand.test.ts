import { brandCss, readableOn } from "../src/lib/brand";

it("writes nothing for missing or unsafe colours", () => {
  expect(brandCss({})).toBe("");
  expect(brandCss({ brand: "red;}body{display:none" })).toBe("");
});

it("writes light and dark brand tokens for a valid hex", () => {
  const css = brandCss({ brand: "#e11d48", accent: "#facc15" });
  expect(css).toContain(":root:root:root{--bf-brand:#e11d48;");
  expect(css).toContain(":root.dark:root:root{");
  expect(css).toContain("--bf-accent:#facc15;--bf-on-accent:#111111");
});

it("picks readable text on a fill", () => {
  expect(readableOn("#ffffff")).toBe("#111111");
  expect(readableOn("#1554d1")).toBe("#ffffff");
});

it("writes warm neutrals, light and dark, only when asked", () => {
  expect(brandCss({ brand: "#d9480f" })).not.toContain("--bf-ink");
  const css = brandCss({ brand: "#d9480f", neutrals: "warm" });
  expect(css).toContain(":root:root:root{--bf-canvas:#fbf8f5;");
  expect(css).toContain(":root.dark:root:root{--bf-canvas:#17120f;");
  expect(css).toContain("--bf-brand:#d9480f;");
  expect(css.match(/--bf-ink:/g)).toHaveLength(3);
});

it("warm neutrals stand without a brand colour, and any other value is ignored", () => {
  expect(brandCss({ neutrals: "warm" })).toContain("--bf-ink:#1f1a17");
  expect(brandCss({ neutrals: "cold" as never })).toBe("");
});
