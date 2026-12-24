import type { Metadata } from "next";

/** Under this many characters a description is shown whole in most search results. */
const DESCRIPTION_MAX = 155;

/** One line of at most `max` characters, cut at a word. For a search description made from text somebody wrote for a page. */
export function clipText(text: string | null | undefined, max = DESCRIPTION_MAX): string {
  const line = (text ?? "").replace(/\s+/g, " ").trim();
  if (line.length <= max) return line;
  const cut = line.slice(0, max - 2);
  const space = cut.lastIndexOf(" ");
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,.;:]+$/, "")}...`;
}

/**
 * The head of one public page: title, description, canonical address, and the card a shared link shows (Open Graph and X). Next.js does not
 * merge `openGraph` with the layout's, so a page needs the whole of it; writing it here keeps every page the same. `path` is the page's own
 * address; the root layout sets `metadataBase`. `wholeTitle`: the title already names the business, so the layout's template is skipped.
 */
export function pageMetadata(p: { siteName: string; title: string; wholeTitle?: boolean; description?: string | null; path: string; image?: string | null; imageAlt?: string; locale?: string }): Metadata {
  const description = clipText(p.description) || undefined;
  const picture = shareImageUrl(p.image);
  const images = picture ? [{ url: picture, alt: p.imageAlt ?? p.title, ...(picture === p.image ? {} : { ...SHARE_SIZE, type: "image/jpeg" }) }] : undefined;
  return {
    title: p.wholeTitle ? { absolute: p.title } : p.title,
    description,
    alternates: { canonical: p.path },
    openGraph: { type: "website", siteName: p.siteName, title: p.title, description, url: p.path, locale: p.locale ?? "en_IN", ...(images ? { images } : {}) },
    twitter: { card: images ? "summary_large_image" : "summary" },
  };
}

/** The size every app that shows link cards asks for. */
export const SHARE_SIZE = { width: 1200, height: 630 };

/** The share picture of an uploaded one: /files/1/fleet/a.webp becomes /share/1/fleet/a.webp.jpg. Any other address is kept. */
export const shareImageUrl = (url: string | null | undefined): string | undefined => (url ? url.replace(/^\/files\/(.+\.(?:webp|jpe?g|png|gif|avif))$/i, "/share/$1.jpg") : undefined);

type FilesHandler = (request: Request, context: { params: Promise<{ path: string[] }> }) => Promise<Response>;

/**
 * The GET handler of a product's /share/[...path] route: an uploaded picture as a small JPEG of 1200 by 630. An uploaded WebP can be larger than
 * the 600 KB WhatsApp takes for a link card, and not every app reads WebP. The product's own /files handler is asked for the picture, so what
 * a host may read is decided in one place. `toJpeg` is the product's (sharp), so this package does not carry it.
 *
 * Usage, in app/share/[...path]/route.ts: `export const GET = createShareImageRoute(filesGet, toJpeg);`
 */
export function createShareImageRoute(files: FilesHandler, toJpeg: (picture: ArrayBuffer) => Promise<Uint8Array>): FilesHandler {
  const notFound = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  return async function GET(request, { params }) {
    const path = [...((await params).path ?? [])];
    const file = path.pop();
    if (!file || !/\.(webp|jpe?g|png|gif|avif)\.jpg$/i.test(file)) return notFound();
    // No range is passed on: the whole picture is needed to draw it again.
    const answer = await files(new Request(request.url.split("?")[0]!, { headers: { host: request.headers.get("host") ?? "" } }), { params: Promise.resolve({ path: [...path, file.slice(0, -4)] }) });
    if (answer.status !== 200) return answer;
    let body: Uint8Array;
    try {
      body = await toJpeg(await answer.arrayBuffer());
    } catch {
      return notFound();
    }
    return new Response(body as BodyInit, {
      headers: { "Content-Type": "image/jpeg", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff", "Cache-Control": answer.headers.get("Cache-Control") ?? "public, max-age=3600" },
    });
  };
}
