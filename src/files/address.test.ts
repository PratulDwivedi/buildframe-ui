import { describe, expect, it } from 'vitest';
import { answerHeaders, makeFileUrls, parseFilePath, safeRange, storageUrl } from './address';

const P = 'shop';
const ok = (...s: string[]) => parseFilePath(s, P);

describe('parseFilePath', () => {
  it('reads tenant id, product folder and file', () => {
    expect(ok('9', P, 'a-1.WEBP')).toEqual({ tenantId: 9, product: P, file: 'a-1.WEBP', ext: 'webp' });
    expect(ok('0', P, 'policy.pdf')).toMatchObject({ tenantId: 0, ext: 'pdf' });
  });
  it.each([
    [['9', P]], [['9', P, 'a.jpg', 'x']], [[]],
    [['x', P, 'a.jpg']], [['-1', P, 'a.jpg']], [['09', P, 'a.jpg']], [['9999999999', P, 'a.jpg']],
    [['9', 'other', 'a.jpg']], [['9', '..', 'a.jpg']],
    [['9', P, '../a.jpg']], [['9', P, 'a..jpg']], [['9', P, '.hidden.jpg']], [['9', P, 'a/b.jpg']], [['9', P, 'a b.jpg']], [['9', P, 'a%2e.jpg']],
    [['9', P, 'a.svg']], [['9', P, 'a.html']], [['9', P, 'a.htm']], [['9', P, 'a.js']], [['9', P, 'a.xml']], [['9', P, 'a.json']], [['9', P, 'a']], [['9', P, 'a.jpg.exe']],
  ])('refuses %j', (segments) => expect(parseFilePath(segments, P)).toBeNull());
});

describe('storageUrl', () => {
  it('points at the public bucket under the tenant folder', () => {
    expect(storageUrl('https://abc.supabase.co/', { tenantId: 9, product: P, file: 'a.jpg', ext: 'jpg' })).toBe('https://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/a.jpg');
  });
});

describe('safeRange', () => {
  it('passes one simple range only', () => {
    expect(safeRange('bytes=0-99')).toBe('bytes=0-99');
    expect(safeRange('bytes=100-')).toBe('bytes=100-');
    for (const bad of [null, '', 'bytes=-', 'bytes=0-1,5-9', 'items=0-1', 'bytes=a-b']) expect(safeRange(bad)).toBeNull();
  });
});

describe('answerHeaders', () => {
  const a = (ext: string) => ({ tenantId: 9, product: P, file: `f.${ext}`, ext });
  const up = (type: string | null, extra: Record<string, string> = {}) => new Headers({ ...(type ? { 'content-type': type } : {}), ...extra });

  it('serves an image inline with the locked headers and cross-origin embedding', () => {
    const h = answerHeaders(a('webp'), up('image/webp', { 'content-length': '10', etag: '"x"' }))!;
    expect(h.get('content-type')).toBe('image/webp');
    expect(h.get('content-disposition')).toBe('inline');
    expect(h.get('x-content-type-options')).toBe('nosniff');
    expect(h.get('content-security-policy')).toContain('sandbox');
    expect(h.get('cross-origin-resource-policy')).toBe('cross-origin');
    expect(h.get('cache-control')).toBe('public, max-age=2592000, s-maxage=86400, stale-while-revalidate=604800');
    expect(h.get('content-length')).toBe('10');
  });
  it('refuses an image whose content type is not an image of that extension', () => {
    for (const bad of [null, 'text/html', 'image/svg+xml', 'application/octet-stream', 'image/png']) expect(answerHeaders(a('webp'), up(bad))).toBeNull();
  });
  it('keeps a content type parameter out of the answer', () => expect(answerHeaders(a('jpg'), up('IMAGE/JPEG; charset=x'))!.get('content-type')).toBe('image/jpeg'));
  it('serves a PDF inline without the sandbox policy, which would stop the viewer', () => {
    const h = answerHeaders(a('pdf'), up('application/pdf'))!;
    expect(h.get('content-disposition')).toBe('inline');
    expect(h.get('cache-control')).toContain('max-age=86400,');
    expect(h.get('content-security-policy')).not.toContain('sandbox');
    expect(h.get('content-security-policy')).toContain("default-src 'none'");
    expect(h.get('cross-origin-resource-policy')).toBeNull();
    expect(answerHeaders(a('pdf'), up('text/html'))).toBeNull();
  });
  it('sends office and text files as an opaque download whatever storage says', () => {
    for (const ext of ['docx', 'xlsx', 'csv', 'txt', 'zip']) {
      const h = answerHeaders(a(ext), up('text/html'))!;
      expect(h.get('content-type')).toBe('application/octet-stream');
      expect(h.get('content-disposition')).toBe(`attachment; filename="f.${ext}"`);
    }
  });
  it('passes the range headers storage sets', () => {
    const h = answerHeaders(a('pdf'), up('application/pdf', { 'content-range': 'bytes 0-9/100', 'accept-ranges': 'bytes' }))!;
    expect(h.get('content-range')).toBe('bytes 0-9/100');
    expect(h.get('accept-ranges')).toBe('bytes');
  });
});

describe('makeFileUrls', () => {
  const f = makeFileUrls({ supabaseUrl: 'https://abc.supabase.co/', product: 'shop' });
  const own = 'https://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/a-1.webp';

  describe('fileUrl', () => {
    it('turns a stored address of this project and product into a path on the page\'s own host', () => {
      expect(f.fileUrl(own)).toBe('/files/9/shop/a-1.webp');
      expect(f.fileUrl('HTTPS://ABC.SUPABASE.CO/storage/v1/object/public/bf-public/0/shop/policy.pdf')).toBe('/files/0/shop/policy.pdf');
    });
    it('is idempotent and leaves everything else as it is', () => {
      expect(f.fileUrl('/files/9/shop/a-1.webp')).toBe('/files/9/shop/a-1.webp');
      for (const same of [
        'https://other.supabase.co/storage/v1/object/public/bf-public/9/shop/a.webp',         // another project
        'https://abc.supabase.co/storage/v1/object/public/other-bucket/9/shop/a.webp',        // another bucket
        'https://abc.supabase.co/storage/v1/object/public/bf-public/9/ecom/a.webp',           // another product folder
        'https://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/a.svg',            // a type the route does not serve
        'https://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/a.webp?v=2',       // a query
        'https://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/a.webp#x',         // a fragment
        'https://abc.supabase.co.evil.example/storage/v1/object/public/bf-public/9/shop/a.webp',
        'https://evil.example/https://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/a.webp',
        'http://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/a.webp',
        'https://abc.supabase.co/storage/v1/object/public/bf-public/9/shop/../a.webp',
        'data:image/png;base64,AAAA', 'not a url', '',
      ]) expect(f.fileUrl(same)).toBe(same);
    });
    it('passes null, undefined and non strings through', () => {
      expect(f.fileUrl(null)).toBeNull();
      expect(f.fileUrl(undefined)).toBeUndefined();
    });
  });

  describe('fileAbsolute', () => {
    it('puts the page\'s own origin in front, for cards, structured data and mail', () => {
      expect(f.fileAbsolute(own, 'https://acme.example')).toBe('https://acme.example/files/9/shop/a-1.webp');
      expect(f.fileAbsolute(own, 'https://acme.example/')).toBe('https://acme.example/files/9/shop/a-1.webp');
    });
    it('leaves an address it does not own as it is', () => {
      expect(f.fileAbsolute('https://elsewhere.example/a.png', 'https://acme.example')).toBe('https://elsewhere.example/a.png');
      expect(f.fileAbsolute(null, 'https://acme.example')).toBeNull();
    });
  });

  describe('fileHtml', () => {
    it('rewrites src and href values that point at a served file, and only those', () => {
      const html = `<p><img src="${own}" alt="x"><a href='${own.replace('a-1.webp', 'rules.pdf')}'>Rules</a> <a href="https://elsewhere.example/">Out</a> ${own}</p>`;
      const out = f.fileHtml(html);
      expect(out).toContain('<img src="/files/9/shop/a-1.webp" alt="x">');
      expect(out).toContain("<a href='/files/9/shop/rules.pdf'>Rules</a>");
      expect(out).toContain('<a href="https://elsewhere.example/">Out</a>');
      expect(out.endsWith(` ${own}</p>`)).toBe(true); // plain text is not touched
    });
    it('leaves an address with a query, another project or an unserved type alone', () => {
      const html = `<img src="${own}?v=1"><img src="https://other.supabase.co/storage/v1/object/public/bf-public/9/shop/a.webp"><img src="${own.replace('.webp', '.svg')}">`;
      expect(f.fileHtml(html)).toBe(html);
    });
    it('handles empty and missing input', () => {
      expect(f.fileHtml('')).toBe('');
      expect(f.fileHtml(null)).toBe('');
      expect(f.fileHtml(undefined)).toBe('');
    });
  });

  it('serves any product folder when none is named', () => {
    const any = makeFileUrls({ supabaseUrl: 'https://abc.supabase.co' });
    expect(any.fileUrl('https://abc.supabase.co/storage/v1/object/public/bf-public/9/ecom/a.webp')).toBe('/files/9/ecom/a.webp');
  });
  it('refuses a project address that is not https', () => {
    expect(() => makeFileUrls({ supabaseUrl: 'http://abc.supabase.co' })).toThrow();
    expect(() => makeFileUrls({ supabaseUrl: '' })).toThrow();
  });
});
