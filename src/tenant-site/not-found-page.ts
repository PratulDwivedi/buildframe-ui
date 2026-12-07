/**
 * The page an unknown or closed tenant address gets. The proxy answers before any tenant (so no theme) is known,
 * so this is self-contained HTML: inline styles, no app CSS, follows the visitor's light or dark setting.
 * Shared by every tenant-site product.
 */
const MARKETING_URL = 'https://www.buildframe.tech';

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function tenantNotFoundHtml(host: string, devHint?: string): string {
  const safeHost = escapeHtml(host.split(':')[0] || 'this address');
  const hint = devHint ? `<p class="dev">${escapeHtml(devHint)}</p>` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Site not found</title>
<style>
:root{--bg:#f8fafc;--card:#fff;--ink:#1f2937;--muted:#5f6a7e;--line:#e2e8f0;--brand:#1e40af;--on:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#0f172a;--card:#1e293b;--ink:#f1f5f9;--muted:#a3adbd;--line:#334155;--brand:#60a5fa;--on:#0f172a}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{width:100%;max-width:440px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:28px 24px;text-align:center}
h1{margin:0 0 8px;font-size:22px;line-height:1.3}
p{margin:0 0 12px;color:var(--muted)}
.host{display:inline-block;max-width:100%;overflow-wrap:anywhere;padding:2px 8px;border-radius:6px;background:var(--bg);border:1px solid var(--line);color:var(--ink);font-family:ui-monospace,Menlo,monospace;font-size:14px}
a{color:var(--brand)}
.dev{font-size:14px}
</style>
</head>
<body>
<main>
<h1>This site is not available</h1>
<p>Nothing is published at <span class="host">${safeHost}</span>.</p>
<p>If you own this address, check its settings in your console.</p>
${hint}
<p><a href="${MARKETING_URL}">Buildframe</a></p>
</main>
</body>
</html>`;
}
