import { logger } from '../../../lib/logger';

/** A provider call that failed. The message never contains our secrets (they only travel in headers/bodies we build). */
export class ProviderError extends Error {
  /**
   * @param status the HTTP status the provider answered with; 0 = no answer at all (timeout, lost connection),
   * so a write may or may not have gone through
   */
  constructor(
    provider: string,
    message: string,
    readonly status?: number,
  ) {
    super(`${provider}: ${message}`.slice(0, 500));
    this.name = 'ProviderError';
  }
}

const TIMEOUT_MS = 30_000;
/** Busy answers (429 rate limit, 503 temporarily unavailable) are retried this many times */
const MAX_RETRIES = 6;
const MAX_WAIT_MS = 60_000;
/** A failed connection or timeout on a read is retried this many times */
const MAX_NETWORK_RETRIES = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Spaces calls at least `minGapMs` apart, even when several run at once.
 * One per provider keeps a sync under the provider's rate limit instead of hitting it.
 */
export function createThrottle(minGapMs: number) {
  let nextAt = 0;
  return async () => {
    const now = Date.now();
    const wait = Math.max(0, nextAt - now);
    nextAt = Math.max(now, nextAt) + minGapMs;
    if (wait > 0) await sleep(wait);
  };
}

/** How long a 429/503 asks us to wait: `X-Retry-In` ("250ms", "1.5s") is exact, `Retry-After` is whole seconds. */
function retryDelay(res: Response, attempt: number): number {
  const exact = /^(\d+(?:\.\d+)?)(ms|s)$/.exec(res.headers.get('x-retry-in')?.trim() ?? '');
  if (exact?.[1]) return Number(exact[1]) * (exact[2] === 's' ? 1000 : 1);
  const seconds = Number(res.headers.get('retry-after'));
  if (Number.isFinite(seconds) && seconds > 0) return seconds * 1000;
  return 1000 * 2 ** attempt; // no hint: back off 1s, 2s, 4s…
}

type RequestOptions = {
  /** Awaited before every attempt (see createThrottle) */
  throttle?: () => Promise<void>;
  /** For providers whose catalog pages are slow to build */
  timeoutMs?: number;
  /** A POST that only reads (a catalog listing), so it is retried like a GET */
  read?: boolean;
  /**
   * A write the provider can't recognise as a repeat (paying an order): a 503 may come after it went through, so it
   * is an answer, not a reason to send it again. A 429 is refused up front and still waited out
   */
  once?: boolean;
  /** false: one try only, when someone waits for the answer */
  retry?: boolean;
};

/**
 * fetch + JSON with a timeout. 429 and 503 are waited out and retried, and so are dropped
 * connections on reads; any other non-2xx answer
 * throws a ProviderError with the provider's own message.
 */
export async function requestJson(
  provider: string,
  url: string,
  init: RequestInit = {},
  { throttle, timeoutMs = TIMEOUT_MS, read, once, retry = true }: RequestOptions = {},
): Promise<unknown> {
  let res: Response;
  for (let attempt = 0; ; attempt++) {
    await throttle?.();
    try {
      res = await fetch(url, {
        ...init,
        headers: { Accept: 'application/json', ...init.headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      const timedOut = err instanceof Error && err.name === 'TimeoutError';
      const reason = timedOut ? 'request timed out' : "can't reach the API";
      // A dropped connection mid-sync shouldn't throw away minutes of work: reads are retried.
      // Writes (orders later) never are, a repeat could buy twice.
      const isRead = read || !init.method || init.method.toUpperCase() === 'GET';
      if (!isRead || !retry || attempt >= MAX_NETWORK_RETRIES) throw new ProviderError(provider, reason, 0);
      const wait = 2000 * 2 ** attempt; // 2s, 4s, 8s
      logger.warn({ provider, reason, waitMs: wait }, 'Provider unreachable, retrying');
      await sleep(wait);
      continue;
    }

    const busy = res.status === 429 || (res.status === 503 && !once);
    if (!busy || !retry || attempt >= MAX_RETRIES) break;
    const wait = Math.min(retryDelay(res, attempt) + 100, MAX_WAIT_MS);
    logger.warn({ provider, status: res.status, waitMs: wait }, 'Provider busy, retrying');
    await res.body?.cancel();
    await sleep(wait);
  }

  const text = await res.text();
  let body: unknown = undefined;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    // Some errors (e.g. edge rate limits) are plain text
  }

  if (!res.ok) {
    throw new ProviderError(
      provider,
      `${res.status} ${errorMessage(body) ?? text.slice(0, 200)}`,
      res.status,
    );
  }
  return body;
}

/** Pulls a readable message out of the common error shapes: {detail}, {message}, {msg}, {error:{message|code}} */
export function errorMessage(body: unknown): string | undefined {
  if (!isObject(body)) return undefined;
  const error = isObject(body.error) ? body.error : undefined;
  const value = body.detail ?? body.message ?? body.msg ?? error?.message ?? error?.code ?? body.error;
  return typeof value === 'string' ? value : undefined;
}

export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** The first array found under one of `keys` (one level deep, then inside `data`), or `value` itself if it is an array. */
export function pickArray(value: unknown, keys: string[]): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.filter(isObject);
  if (!isObject(value)) return [];
  for (const key of keys) {
    if (Array.isArray(value[key])) return (value[key] as unknown[]).filter(isObject);
  }
  if (isObject(value.data) || Array.isArray(value.data)) return pickArray(value.data, keys);
  return [];
}

export const str = (...values: unknown[]): string | null => {
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim();
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  }
  return null;
};

/** A non-negative decimal as a string, or null. Accepts numbers and numeric strings. */
export const decimal = (...values: unknown[]): string | null => {
  for (const v of values) {
    const s = typeof v === 'number' ? String(v) : typeof v === 'string' ? v.trim() : '';
    if (/^\d+(\.\d+)?$/.test(s)) return s;
  }
  return null;
};

export const int = (...values: unknown[]): number | null => {
  for (const v of values) {
    const n = typeof v === 'string' ? Number(v) : v;
    if (typeof n === 'number' && Number.isInteger(n) && n >= 0) return n;
  }
  return null;
};

export const bool = (...values: unknown[]): boolean | null => {
  for (const v of values) {
    if (typeof v === 'boolean') return v;
    if (v === 1 || v === '1' || v === 'true') return true;
    if (v === 0 || v === '0' || v === 'false') return false;
  }
  return null;
};

/** Only absolute http(s) URLs are kept, so we never store a path relative to someone else's site. */
export const absoluteUrl = (...values: unknown[]): string | null => {
  const v = str(...values);
  return v && /^https?:\/\//i.test(v) ? v.slice(0, 500) : null;
};

/** Region code from an explicit value, else from "(US)" / "[EU]" in the name, else GLB (global). */
export function regionFrom(explicit: unknown, name: string): { code: string; name: string | null } {
  const value = str(explicit);
  if (value) return { code: value.toUpperCase().slice(0, 30), name: value.slice(0, 100) };
  const match = /[([]\s*([A-Za-z]{2,3})\s*[)\]]/.exec(name);
  if (match?.[1]) return { code: match[1].toUpperCase(), name: null };
  return { code: 'GLB', name: null };
}

/** Region names providers use for areas, mapped to the codes the dashboard knows */
const AREA_CODES: Record<string, string> = {
  global: 'GLB',
  worldwide: 'WW',
  europe: 'EU',
  'latin america': 'LATAM',
  latam: 'LATAM',
  cis: 'CIS',
  asia: 'AS',
  'north america': 'NA',
  mena: 'MENA',
  'middle east': 'MENA',
  'middle east and north africa': 'MENA',
  'middle east & north africa': 'MENA',
  // Common short forms and older names
  usa: 'US',
  'united states of america': 'US',
  uk: 'GB',
  uae: 'AE',
  turkey: 'TR',
  'south korea': 'KR',
  korea: 'KR',
  vietnam: 'VN',
  russia: 'RU',
  'hong kong': 'HK',
  taiwan: 'TW',
};

/** English country name → ISO code, built once from Node's own country data */
let countryCodes: Map<string, string> | null = null;
function countryCodeMap() {
  if (countryCodes) return countryCodes;
  countryCodes = new Map();
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  for (let a = 65; a <= 90; a++) {
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      try {
        const name = names.of(code);
        if (name && name !== code) countryCodes.set(name.toLowerCase(), code);
      } catch {
        // Not a region code
      }
    }
  }
  return countryCodes;
}

/**
 * The code for a provider's region name: "Indonesia" → ID, "Global" → GLB, "Europe" → EU.
 * Null when it isn't one country or known area (e.g. "KH/MY/PH/SG", "Special").
 */
export function regionCodeFor(name: string | null): string | null {
  const key = name?.trim().toLowerCase();
  if (!key) return null;
  return AREA_CODES[key] ?? countryCodeMap().get(key) ?? null;
}

/**
 * GalaxyLink and GamesDrop docs aren't public, so their mappings follow the integration guide.
 * Logging one raw catalog row per sync makes a wrong field name easy to spot. Catalog rows hold no secrets.
 */
export function logSample(provider: string, kind: string, row: unknown) {
  logger.info({ provider, kind, sample: row }, 'Provider catalog sample row');
}
