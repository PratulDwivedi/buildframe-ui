// Files on the visitor's own address. A product never prints a storage address: it prints /files/<tenant id>/<product>/<file>
// on the page's own host, and its /files route serves the file after the platform confirms that host may read that folder.
// Plain functions, no React and no Node: safe in server components, route handlers, client code and emails.

/** Inline types must come back from storage with exactly one of these content types. */
const INLINE: Record<string, string[]> = {
  webp: ["image/webp"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
  gif: ["image/gif"],
  avif: ["image/avif"],
  pdf: ["application/pdf"],
};

/** Downloaded, never shown in the page: whatever storage says, they go out as an opaque download. */
const DOWNLOAD = new Set(["docx", "doc", "xlsx", "xls", "pptx", "ppt", "csv", "txt", "zip"]);

// svg, html, htm, xhtml, js, mjs, xml, json and anything else are not served at all: script in one of them would run on the
// customer's own domain, next to its console session.

export type FileAddress = { tenantId: number; product: string; file: string; ext: string };

const FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/;
const STORAGE_PATH = "/storage/v1/object/public/bf-public/";

/** The three segments after /files (<tenant id>/<product>/<file>), or null when this is not a file the route serves. */
export function parseFilePath(segments: string[], product: string): FileAddress | null {
  if (segments.length !== 3) return null;
  const [id, folder, file] = segments;
  if (!/^(0|[1-9][0-9]{0,8})$/.test(id) || folder !== product) return null;
  if (!FILE_NAME.test(file) || file.includes("..")) return null;
  const dot = file.lastIndexOf(".");
  if (dot < 1) return null;
  const ext = file.slice(dot + 1).toLowerCase();
  if (!(ext in INLINE) && !DOWNLOAD.has(ext)) return null;
  return { tenantId: Number(id), product: folder, file, ext };
}

/** The storage address of the file, from the project's own address. */
export const storageUrl = (supabaseUrl: string, a: FileAddress) =>
  `${supabaseUrl.replace(/\/+$/, "")}${STORAGE_PATH}${a.tenantId}/${a.product}/${a.file}`;

/** A single simple range, as browsers and PDF viewers send it, or null. */
export const safeRange = (v: string | null): string | null => (v && /^bytes=\d*-\d*$/.test(v) && v !== "bytes=-" ? v : null);

/**
 * Headers of the answer, or null when storage's reply is not acceptable for this type (an inline type whose content type
 * is not the expected one is refused, so a renamed file cannot be passed off as an image).
 */
export function answerHeaders(a: FileAddress, upstream: Headers): Headers | null {
  const h = new Headers();
  const inline = INLINE[a.ext];
  if (inline) {
    const type = (upstream.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!inline.includes(type)) return null;
    h.set("Content-Type", type);
    h.set("Content-Disposition", "inline");
  } else {
    h.set("Content-Type", "application/octet-stream");
    h.set("Content-Disposition", `attachment; filename="${a.file}"`);
  }
  h.set("X-Content-Type-Options", "nosniff");
  // A sandbox policy stops the browser's own PDF viewer, so a PDF gets the same lock without it (a PDF's script runs in the viewer, not on this origin).
  h.set("Content-Security-Policy", a.ext === "pdf" ? "default-src 'none'; style-src 'unsafe-inline'" : "default-src 'none'; sandbox");
  if (inline && a.ext !== "pdf") h.set("Cross-Origin-Resource-Policy", "cross-origin");
  // File names carry a random part, so a file never changes in place: a day in the CDN, a week of stale answer while it refreshes. A browser keeps a
  // picture 30 days (one deleted here may stay that long on a phone that saw it) and any other file, such as a PDF, one day.
  const picture = inline && a.ext !== "pdf";
  h.set("Cache-Control", `public, max-age=${picture ? 2592000 : 86400}, s-maxage=86400, stale-while-revalidate=604800`);
  for (const name of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
    const v = upstream.get(name);
    if (v) h.set(name, v);
  }
  return h;
}

export type FileUrlOptions = {
  /** The project's address (NEXT_PUBLIC_SUPABASE_URL). Only addresses on this host are rewritten. */
  supabaseUrl: string;
  /** Only this product's folder is rewritten (its /files route serves that folder only). Omit to rewrite any folder. */
  product?: string;
};

export type FileUrls = {
  /** A stored storage address as a path on the page's own host, or the value unchanged when it is not one the route serves. */
  fileUrl<T extends string | null | undefined>(stored: T): T;
  /** The same with the page's origin in front, for Open Graph and Twitter cards, structured data, feeds and mail. */
  fileAbsolute<T extends string | null | undefined>(stored: T, origin: string): T;
  /** Stored page text: every `src` or `href` that holds such an address is rewritten; plain text is not touched. */
  fileHtml(html: string | null | undefined): string;
};

export function makeFileUrls(options: FileUrlOptions): FileUrls {
  let project: URL;
  try {
    project = new URL(options.supabaseUrl);
  } catch {
    throw new Error("makeFileUrls: supabaseUrl is not a web address");
  }
  if (project.protocol !== "https:") throw new Error("makeFileUrls: supabaseUrl must be https");
  const origin = project.origin;
  const wanted = options.product;

  const convert = (stored: string): string => {
    let u: URL;
    try {
      u = new URL(stored);
    } catch {
      return stored;
    }
    if (u.protocol !== "https:" || u.origin !== origin || u.search || u.hash || u.username || u.password) return stored;
    if (!u.pathname.startsWith(STORAGE_PATH)) return stored;
    const a = parseFilePath(u.pathname.slice(STORAGE_PATH.length).split("/"), wanted ?? u.pathname.slice(STORAGE_PATH.length).split("/")[1] ?? "");
    // The path must come back exactly as stored: a percent-encoded or normalised look-alike is left alone.
    if (!a || u.pathname !== `${STORAGE_PATH}${a.tenantId}/${a.product}/${a.file}`) return stored;
    return `/files/${a.tenantId}/${a.product}/${a.file}`;
  };

  const fileUrl = ((stored: unknown) => (typeof stored === "string" ? convert(stored) : stored)) as FileUrls["fileUrl"];
  const fileAbsolute = ((stored: unknown, base: string) => {
    if (typeof stored !== "string") return stored;
    const path = convert(stored);
    return path.startsWith("/files/") ? `${base.replace(/\/+$/, "")}${path}` : stored;
  }) as FileUrls["fileAbsolute"];
  const fileHtml = (html: string | null | undefined) =>
    (html ?? "").replace(/(\s(?:src|href)=)(["'])([^"'<>]*)\2/gi, (whole, lead: string, quote: string, value: string) => {
      const next = convert(value);
      return next === value ? whole : `${lead}${quote}${next}${quote}`;
    });
  return { fileUrl, fileAbsolute, fileHtml };
}
