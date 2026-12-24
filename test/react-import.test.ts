import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// A product compiles this package's source with its own tools. One that uses the classic JSX transform (a test runner,
// usually) needs React in scope in every file that writes a tag.
const root = join(__dirname, "..", "src");
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith(".tsx") && !e.name.endsWith(".test.tsx") ? [join(dir, e.name)] : []));

describe("every component file", () => {
  it("imports React", () => {
    const missing = files(root).filter((f) => !/^import (\* as )?React\b/m.test(readFileSync(f, "utf8")));
    expect(missing.map((f) => relative(root, f))).toEqual([]);
  });
});
