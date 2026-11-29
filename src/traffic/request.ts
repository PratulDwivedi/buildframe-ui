/**
 * What the server reads from a traffic hit's request: browser, system and device from the User-Agent, place from
 * Vercel's geo headers (absent elsewhere), and whether it is a machine. The IP address is never read.
 * The browser's own claims about these are not used.
 */
export interface TrafficRequest {
  bot: boolean;
  browser?: string;
  os?: string;
  device_type?: 'mobile' | 'tablet' | 'desktop';
  country?: string;
  region?: string;
  city?: string;
}

// "(?<!cu)bot": Cubot is a phone maker, not a bot.
const BOT = /(?<!cu)bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|^whatsapp\/|curl\/|wget|python-|httpclient|okhttp|go-http|node-fetch|axios|monitor|pingdom|scrapy|vercel-/i;

// Order matters: Edge, Opera and Samsung say "Chrome" too, and Chrome says "Safari".
const BROWSERS: [RegExp, string][] = [
  [/edg(e|a|ios)?\//i, 'Edge'],
  [/opr\/|opera/i, 'Opera'],
  [/samsungbrowser\//i, 'Samsung Internet'],
  [/chrome\/|crios\//i, 'Chrome'],
  [/firefox\/|fxios\//i, 'Firefox'],
  [/safari\//i, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [
  [/windows/i, 'Windows'],
  [/iphone|ipad|ipod/i, 'iOS'],
  [/android/i, 'Android'],
  [/mac os x/i, 'macOS'],
  [/cros/i, 'ChromeOS'],
  [/linux/i, 'Linux'],
];

export function trafficFromRequest(headers: { get(name: string): string | null }): TrafficRequest {
  const ua = headers.get('user-agent') ?? '';
  if (!ua || BOT.test(ua)) return { bot: true };
  const out: TrafficRequest = { bot: false };
  const browser = BROWSERS.find(([re]) => re.test(ua))?.[1];
  const os = SYSTEMS.find(([re]) => re.test(ua))?.[1];
  if (browser) out.browser = browser;
  if (os) out.os = os;
  out.device_type = /ipad|tablet|android(?!.*mobi)/i.test(ua) ? 'tablet' : /mobi|iphone|ipod/i.test(ua) ? 'mobile' : 'desktop';
  const country = headers.get('x-vercel-ip-country');
  if (country && /^[A-Z]{2}$/.test(country)) out.country = country;
  const region = headers.get('x-vercel-ip-country-region');
  if (region) out.region = region;
  const city = headers.get('x-vercel-ip-city');
  if (city) {
    try {
      out.city = decodeURIComponent(city);
    } catch {
      out.city = city;
    }
  }
  return out;
}
