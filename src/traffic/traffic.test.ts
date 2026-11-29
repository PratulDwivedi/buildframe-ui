import { describe, expect, it, vi } from 'vitest';
import { postTraffic, trafficContext, type TrafficEnv } from './client';
import { trafficFromRequest } from './request';

function memory(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), key: () => null, length: 0 };
}
const env = (over: Partial<TrafficEnv> = {}): TrafficEnv => ({ localStorage: memory(), sessionStorage: memory(), referrer: '', query: '', hostname: 'acme.example.com', ...over });
const KEYS = { visitor: 'v', session: 's' };

describe('trafficContext', () => {
  it('keeps the same ids on the next call', () => {
    const e = env();
    const a = trafficContext(e, KEYS)!;
    expect(trafficContext(e, KEYS)).toEqual(a);
    expect(a.visitor_id).not.toBe(a.session_id);
  });
  it('uses an id already stored', () => {
    const local = memory();
    local.setItem('v', 'existing-visitor');
    expect(trafficContext(env({ localStorage: local }), KEYS)!.visitor_id).toBe('existing-visitor');
  });
  it('builds nothing for Do Not Track or Global Privacy Control', () => {
    expect(trafficContext(env({ doNotTrack: '1' }), KEYS)).toBeNull();
    expect(trafficContext(env({ globalPrivacyControl: true }), KEYS)).toBeNull();
  });
  it('still works with storage blocked, with ids that hold for the page', () => {
    const e = env({ localStorage: null, sessionStorage: null });
    expect(trafficContext(e, KEYS)).toEqual(trafficContext(e, KEYS));
  });
  it('sends the referrer host only, and never its own', () => {
    expect(trafficContext(env({ referrer: 'https://www.google.com/search?q=secret' }), KEYS)!.referrer_host).toBe('www.google.com');
    expect(trafficContext(env({ referrer: 'https://acme.example.com/a' }), KEYS)!.referrer_host).toBeUndefined();
    expect(trafficContext(env({ referrer: 'not a url' }), KEYS)!.referrer_host).toBeUndefined();
  });
  it('reads the utm values', () => {
    expect(trafficContext(env({ query: '?utm_source=news&utm_campaign=launch&q=x' }), KEYS)!.utm).toEqual({ source: 'news', campaign: 'launch' });
  });
});

describe('postTraffic', () => {
  it('never throws', () => {
    expect(() => postTraffic('/api/track', {}, vi.fn(() => { throw new Error('x'); }) as unknown as typeof fetch)).not.toThrow();
  });
});

const h = (o: Record<string, string>) => ({ get: (n: string) => o[n] ?? null });

describe('trafficFromRequest', () => {
  it.each([
    '',
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'facebookexternalhit/1.1',
    'WhatsApp/2.23.20.0',
    'curl/8.4.0',
    'Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/120.0 Safari/537.36',
  ])('treats "%s" as a bot', (ua) => expect(trafficFromRequest(h({ 'user-agent': ua })).bot).toBe(true));

  it('reads a phone', () => {
    const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1';
    expect(trafficFromRequest(h({ 'user-agent': ua, 'x-vercel-ip-country': 'IN', 'x-vercel-ip-city': 'New%20Delhi' }))).toEqual({
      bot: false, browser: 'Safari', os: 'iOS', device_type: 'mobile', country: 'IN', city: 'New Delhi',
    });
  });
  it('does not call a Cubot phone a bot', () => {
    const ua = 'Mozilla/5.0 (Linux; Android 11; CUBOT NOTE 20) AppleWebKit/537.36 Chrome/110.0 Mobile Safari/537.36';
    expect(trafficFromRequest(h({ 'user-agent': ua })).bot).toBe(false);
  });
  it('knows an Android tablet', () => {
    const ua = 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 Chrome/120.0 Safari/537.36';
    expect(trafficFromRequest(h({ 'user-agent': ua })).device_type).toBe('tablet');
  });
});
