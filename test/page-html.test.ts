import { describe, expect, it } from "vitest";
import { linkPolicy } from "../src/site/link-policy";
import { drawablePageHtml } from "../src/site/page-html";

describe('drawablePageHtml', () => {
  const good =
    '<h2 style="text-align: center">Hi</h2><p><a href="/contact">c</a> <a target="_blank" rel="noopener noreferrer" href="https://a.example/x?a=1&amp;b=2">s</a></p>' +
    '<img src="https://cdn.example/1/realestate/a.png" alt="x" data-align="center" style="width: 50%"><ul data-type="taskList"><li data-type="taskItem" data-checked="true"><div><p>y</p></div></li></ul>';
  it('keeps what the editor writes', () => expect(drawablePageHtml(good)).toBe(good));
  it('keeps the html view of the editor as seen in the browser (2026-11-26), which the database accepts too', () => {
    const real = '<h2>Who we are</h2>\n<p>We help with <strong>offices &amp; shops</strong>. See <a href="https://www.example.com/a?x=1&amp;y=2">site</a> today.</p>\n<blockquote>\n  <p>A quote</p>\n</blockquote>\n<ul data-type="taskList">\n  <li data-checked="false" data-type="taskItem">\n    <div>\n      <p>Done item</p>\n    </div>\n  </li>\n</ul>\n<table style="min-width: 50px;">\n  <colgroup>\n    <col style="min-width: 25px;">\n  </colgroup>\n  <tbody>\n    <tr>\n      <th>\n        <p>Area</p>\n      </th>\n      <td>\n        <p></p>\n      </td>\n    </tr>\n  </tbody>\n</table>';
    expect(drawablePageHtml(real)).toBe(real);
  });
  it.each([
    '<script>x</script>', '<p onclick="a()">a</p>', '<p/onclick="a()">a</p>', "<p onclick='a()'>a</p>", '<img src=x onerror=a()>', '<iframe src="https://a.example"></iframe>',
    '<!-- c -->', '<a href="javascript:alert(1)">a</a>', '<a href="java&#115;cript:a">a</a>', '<a href="javascript&colon;a">a</a>', '<a href="//evil.example">a</a>',
    '<a href="/&sol;evil.example">a</a>', '<a href="tel:+919800000000">a</a>', '<a href="https://wa.me/919800000000">a</a>', '<p class="x">a</p>', '<p style="position: fixed">a</p>',
    '<img src="data:image/png;base64,AA==">', '<img src="x" ',
  ])('draws nothing for %s', (html) => expect(drawablePageHtml(`<p>ok</p>${html}`)).toBe(''));
});

// HTML separates tags and settings only by space, tab, newline, form feed and return. Anything else that "looks like" a space must not be read as one
// (review 2026-11-26, F1: a script could hide inside what the check took for a quoted value).
describe('drawablePageHtml and look-alike spaces', () => {
  const odd = [0x01, 0x0b, 0x1c, 0x85, 0xa0, 0x1680, 0x2003, 0x2028, 0x202f, 0x3000, 0xfeff].map((c) => String.fromCharCode(c));
  it.each(odd.map((c) => [c.charCodeAt(0).toString(16), c]))('U+%s never separates a tag from its settings', (_, c) => {
    expect(drawablePageHtml(`<a${c}rel="/ autofocus tabindex=0 onfocus=alert(1) ">x</a>`)).toBe('');
    expect(drawablePageHtml(`<a rel="x"${c}title="/ onfocus=alert(1) ">x</a>`)).toBe('');
    expect(drawablePageHtml(`<p${c}>x</p>`)).toBe('');
    expect(drawablePageHtml(`<a href="https://a.example/${c}b">x</a>`)).toBe('');
  });
  it('refuses named character references other than the ones the editor writes', () => {
    expect(drawablePageHtml('<p>a&thinsp;b</p>')).toBe('');
    expect(drawablePageHtml('<p>a&nbspb</p>')).toBe('');
    expect(drawablePageHtml('<p>a &amp; b &lt; c &gt; d&nbsp;e &quot;f&quot;</p>')).toBe('<p>a &amp; b &lt; c &gt; d&nbsp;e &quot;f&quot;</p>');
  });
  it('keeps ordinary words with unusual spaces between them', () => {
    const html = `<p>a${String.fromCharCode(0xa0)}b</p>\n<p>c</p>`;
    expect(drawablePageHtml(html)).toBe(html);
  });
});

// Allowed tags that do not pair up can close or swallow the page around the text (review 2026-11-26, N2).
describe('drawablePageHtml and tags that do not pair up', () => {
  it.each([
    '</div></div><div>', '<p>a</p></div>', '<div><p>a</p>', '<p><strong>a</p></strong>', '<ul><li>a</ul>', '<p/>', '<p>a</p></br>', '<table><tbody></table></tbody>', '98000</li>00000',
  ])('draws nothing for %s', (html) => expect(drawablePageHtml(html)).toBe(''));
  it('needs no closing tag for a line break, a rule, a picture or a column', () => {
    const html = '<p>a<br>b<br/></p><hr><img src="https://cdn.example/1/realestate/a.png"><table><colgroup><col></colgroup><tbody><tr><td><p>x</p></td></tr></tbody></table>';
    expect(drawablePageHtml(html)).toBe(html);
  });
});

describe("drawablePageHtml for a business with a public number", () => {
  const links = linkPolicy({ businessContact: true });
  const page = (href: string) => `<p><a href="${href.replaceAll("&", "&amp;")}">x</a></p>`;
  it.each(["tel:+919800000000", "https://wa.me/919800000000", "https://wa.me/919800000000?text=Hi%20there"])("draws %s", (href) => {
    expect(drawablePageHtml(page(href), links)).toBe(page(href));
    expect(drawablePageHtml(page(href))).toBe("");
  });
  it.each(["tel:123", "tel:+91 98000", "https://wa.me/abc", "https://wa.me/919800000000?x=1", "https://api.whatsapp.com/send", "javascript:a", "//evil.example"])("still refuses %s", (href) => {
    expect(drawablePageHtml(page(href), links)).toBe("");
  });
});

describe("drawablePageHtml and pictures served as the site's own files", () => {
  it("draws a /files address", () => {
    const html = '<img src="/files/10/fleet/a-1.png">';
    expect(drawablePageHtml(html)).toBe(html);
  });
  it.each(["/files/10/fleet/../a.png", "/files/10/a.png", "/other/a.png", "//files/10/fleet/a.png", "/files/10/fleet/a.png?x=1"])("refuses %s", (src) => {
    expect(drawablePageHtml(`<img src="${src}">`)).toBe("");
  });
});
