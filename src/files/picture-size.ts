// Smaller copies of an uploaded picture. The address stays the file's own, /files/<tenant id>/<product>/<file>, with ?w=<width>; the product's
// /files route draws that copy the first time somebody asks (createFilesRoute, `resize`) and the CDN keeps it. Plain functions, safe anywhere.

/** The only widths the route makes, so nobody can ask for thousands of different copies. */
export const PICTURE_WIDTHS = [480, 828, 1200, 1600, 1920] as const;
const OWN_PICTURE = /^\/files\/[^?#]+\.(webp|jpe?g|png|avif)$/i;

/** The width a request asks for in ?w=, or null for the picture as it is. */
export function askedWidth(url: string): number | null {
  const w = new URL(url).searchParams.get("w");
  return PICTURE_WIDTHS.find((x) => String(x) === w) ?? null;
}

/** One copy at most `width` wide. An address the route does not serve (another site, a GIF) is returned as it is. */
export const sizedPicture = <T extends string | null | undefined>(url: T, width: (typeof PICTURE_WIDTHS)[number]): T => (url && OWN_PICTURE.test(url) ? (`${url}?w=${width}` as T) : url);

/** `src` and `srcSet` of an img, so a phone downloads a phone's picture. Give the img a true `sizes`, or the browser assumes the full screen width. */
export function pictureSet(url: string): { src: string; srcSet?: string } {
  if (!OWN_PICTURE.test(url)) return { src: url };
  return { src: `${url}?w=1200`, srcSet: PICTURE_WIDTHS.map((w) => `${url}?w=${w} ${w}w`).join(", ") };
}

/**
 * `sizes` for a phone with a 3x screen asks for a 2x picture: nobody can tell them apart at arm's length, and the file is about half. The phone's
 * width is the last entry of the list, the one without a condition.
 */
export const phoneSizes = (sizes: string): string => `(max-width: 640px) and (min-resolution: 2.5dppx) calc(${sizes.split(",").pop()!.trim()} * 0.67), ${sizes}`;

/**
 * Checked page html (`drawablePageHtml`) made ready for a phone: every own picture gets its smaller copies, every picture loads only as it comes
 * near the screen, and a wide table scrolls sideways inside its own box (`.bf-table-scroll` in rich-text.css) instead of being squeezed.
 */
export const sizePageHtml = (html: string, sizes = "(min-width: 768px) 736px, 100vw"): string =>
  html.replace(/<img((?:\s+[a-z][a-z-]*="[^"<]*")*)\s*\/?>/g, (_whole, attrs: string) => {
    const src = /\ssrc="([^"]*)"/.exec(attrs)?.[1] ?? "";
    const { srcSet } = pictureSet(src);
    return `<img${attrs} loading="lazy" decoding="async"${srcSet ? ` srcset="${srcSet}" sizes="${phoneSizes(sizes)}"` : ""}>`;
  })
    .replace(/<table(?=[\s>])/g, '<div class="bf-table-scroll"><table')
    .replace(/<\/table\s*>/g, "</table></div>");
