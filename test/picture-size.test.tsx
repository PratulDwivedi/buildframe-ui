import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { SitePicture } from "../src";
import { askedWidth, pictureSet, sizedPicture, sizePageHtml } from "../src/files/picture-size";

const OWN = "/files/1/acme/a.webp";

it("offers the copies of an own picture, and leaves any other address alone", () => {
  expect(pictureSet(OWN).srcSet).toContain(`${OWN}?w=480 480w, `);
  expect(sizedPicture(OWN, 480)).toBe(`${OWN}?w=480`);
  for (const other of ["https://example.com/a.webp", "/files/1/acme/a.gif", "/files/1/acme/a.webp?x=1"]) {
    expect(pictureSet(other)).toEqual({ src: other });
    expect(sizedPicture(other, 480)).toBe(other);
  }
  expect(sizedPicture(null, 480)).toBeNull();
});

it("reads only the widths it makes", () => {
  expect([askedWidth("https://a.example/x?w=1200"), askedWidth("https://a.example/x?w=1201"), askedWidth("https://a.example/x")]).toEqual([1200, null, null]);
});

it("loads a picture late unless it is the first one seen", () => {
  render(<><SitePicture src={OWN} alt="late" sizes="50vw" /><SitePicture src={OWN} alt="first" sizes="100vw" priority /></>);
  expect(screen.getByAltText("late")).toHaveAttribute("loading", "lazy");
  expect(screen.getByAltText("first")).toHaveAttribute("fetchpriority", "high");
  expect(screen.getByAltText("late")).toHaveAttribute("sizes", "(max-width: 640px) and (min-resolution: 2.5dppx) calc(50vw * 0.67), 50vw");
});

it("sizes the pictures of a written page and keeps everything else", () => {
  const out = sizePageHtml(`<p>Hi</p><img src="${OWN}" alt="A" width="600"><img src="https://example.com/b.png">`);
  expect(out).toContain(`<p>Hi</p><img src="${OWN}" alt="A" width="600" loading="lazy" decoding="async" srcset="${OWN}?w=480 480w`);
  expect(out).toContain('<img src="https://example.com/b.png" loading="lazy" decoding="async">');
});

it("puts a table in a box of its own, so it can scroll", () => {
  expect(sizePageHtml("<table><tbody><tr><td>A</td></tr></tbody></table><p>x</p>")).toBe('<div class="bf-table-scroll"><table><tbody><tr><td>A</td></tr></tbody></table></div><p>x</p>');
});
