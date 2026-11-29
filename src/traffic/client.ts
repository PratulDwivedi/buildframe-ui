/**
 * What a visitor's browser sends with a traffic hit, shared by every product that counts its own pages. No cookie: a
 * random visitor id in localStorage and a session id in sessionStorage. Do Not Track and Global Privacy Control are
 * honoured (nothing at all is built). The browser objects are passed in, so the rules are tested without a browser.
 */
export interface TrafficEnv {
  localStorage: Storage | null;
  sessionStorage: Storage | null;
  /** document.referrer */
  referrer: string;
  /** window.location.search */
  query: string;
  hostname: string;
  doNotTrack?: string | null;
  globalPrivacyControl?: boolean;
}

export interface TrafficContext {
  visitor_id: string;
  session_id: string;
  /** Host of the page the visitor came from, never this site's own and never its path. */
  referrer_host?: string;
  utm?: { source?: string; medium?: string; campaign?: string };
}

export interface TrafficKeys {
  visitor: string;
  session: string;
}

const kept = new WeakMap<object, Map<string, string>>();

/** The id under `key`, made on first use. With storage blocked it lasts as long as the page. */
function idFrom(storage: Storage | null, env: object, key: string): string {
  try {
    const existing = storage?.getItem(key);
    if (existing && existing.length >= 8) return existing;
    if (storage) {
      const made = crypto.randomUUID();
      storage.setItem(key, made);
      return made;
    }
  } catch {
    // fall through to the in memory id
  }
  const mine = kept.get(env) ?? new Map<string, string>();
  kept.set(env, mine);
  const id = mine.get(key) ?? crypto.randomUUID();
  mine.set(key, id);
  return id;
}

export function trafficContext(env: TrafficEnv, keys: TrafficKeys): TrafficContext | null {
  if (env.doNotTrack === '1' || env.doNotTrack === 'yes' || env.globalPrivacyControl === true) return null;
  const out: TrafficContext = {
    visitor_id: idFrom(env.localStorage, env, keys.visitor),
    session_id: idFrom(env.sessionStorage, env, keys.session),
  };
  try {
    const host = env.referrer ? new URL(env.referrer).hostname.toLowerCase() : '';
    if (host && host !== env.hostname.toLowerCase()) out.referrer_host = host;
  } catch {
    // a referrer that is not an address says nothing
  }
  const q = new URLSearchParams(env.query);
  const utm: NonNullable<TrafficContext['utm']> = {};
  for (const k of ['source', 'medium', 'campaign'] as const) {
    const v = q.get(`utm_${k}`)?.trim();
    if (v) utm[k] = v.slice(0, 80);
  }
  if (Object.keys(utm).length) out.utm = utm;
  return out;
}

/** The context from this browser, or null on the server and when the visitor asked not to be tracked. */
export function browserTrafficContext(keys: TrafficKeys): TrafficContext | null {
  if (typeof window === 'undefined') return null;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const store = (get: () => Storage) => {
    try {
      return get();
    } catch {
      return null;
    }
  };
  return trafficContext(
    {
      localStorage: store(() => window.localStorage),
      sessionStorage: store(() => window.sessionStorage),
      referrer: document.referrer,
      query: window.location.search,
      hostname: window.location.hostname,
      doNotTrack: nav.doNotTrack ?? (window as unknown as { doNotTrack?: string }).doNotTrack ?? nav.msDoNotTrack,
      globalPrivacyControl: nav.globalPrivacyControl,
    },
    keys,
  );
}

/** Fire and forget. Never throws and never waits: counting must not touch the page. */
export function postTraffic(url: string, body: unknown, fetchFn: typeof fetch = fetch): void {
  try {
    void fetchFn(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
  } catch {
    // swallowed on purpose
  }
}
