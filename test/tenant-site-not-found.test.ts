import { describe, expect, it } from "vitest";
import { tenantNotFoundHtml } from "../src/tenant-site/not-found-page";

describe("tenantNotFoundHtml", () => {
  it("names the host without its port and escapes it", () => {
    const html = tenantNotFoundHtml("<script>x</script>.example:3090");
    expect(html).not.toContain("<script>x");
    expect(html).toContain("&#60;script&#62;");
    expect(html).not.toContain(":3090");
  });
  it("is not for search engines and shows a dev hint only when given, escaped", () => {
    expect(tenantNotFoundHtml("a.example")).toContain("noindex");
    expect(tenantNotFoundHtml("a.example")).not.toContain('class="dev"');
    const h = tenantNotFoundHtml("a.example", "Open <b>x</b>");
    expect(h).toContain('class="dev"');
    expect(h).not.toContain("<b>x");
  });
  it("uses no em or en dash", () => {
    expect(tenantNotFoundHtml("a.example", "hint")).not.toMatch(/[–—]/);
  });
});
