import { logger } from '../../lib/logger';
import { ApiError } from '../../utils/api-error';

/**
 * Market exchange rates, used to show provider prices in a zone's currency (e.g. USD → EGP).
 * Source: open.er-api.com (free, no key, refreshed daily). Its connection can be slow, so:
 * rates are kept in memory, loaded at startup, refreshed in the background, and a request never
 * waits on a refresh when it can be answered with the rates already held.
 */
const SOURCE_URL = 'https://open.er-api.com/v6/latest/USD';
const TTL_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 30_000;
/** With no rates held yet, a request waits this long for the first load, then gets a 503 */
const FIRST_LOAD_WAIT_MS = 3_000;
/** After a failed refresh, wait this long before trying again */
const RETRY_AFTER_MS = 60_000;

export type ExchangeRates = {
  /** Every rate is "units of that currency per 1 base" */
  base: 'USD';
  rates: Record<string, number>;
  /** When the source last published these rates */
  updatedAt: string;
};

let cached: { value: ExchangeRates; fetchedAt: number } | null = null;
let inFlight: Promise<ExchangeRates> | null = null;
let failedAt = 0;

async function fetchRates(): Promise<ExchangeRates> {
  const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`rates source answered ${res.status}`);
  const body = (await res.json()) as {
    result?: string;
    base_code?: string;
    rates?: Record<string, unknown>;
    time_last_update_unix?: number;
  };
  if (body.result !== 'success' || body.base_code !== 'USD' || !body.rates) {
    throw new Error('rates source sent an unexpected answer');
  }

  const rates: Record<string, number> = {};
  for (const [code, rate] of Object.entries(body.rates)) {
    if (/^[A-Z]{3}$/.test(code) && typeof rate === 'number' && rate > 0) rates[code] = rate;
  }
  const updatedAt = new Date((body.time_last_update_unix ?? Date.now() / 1000) * 1000).toISOString();
  return { base: 'USD', rates, updatedAt };
}

/** Starts a refresh unless one is running or the last one just failed. Never throws. */
export function refreshRates(): Promise<ExchangeRates> | null {
  if (inFlight) return inFlight;
  if (Date.now() - failedAt < RETRY_AFTER_MS) return null;

  inFlight = fetchRates()
    .then((value) => {
      cached = { value, fetchedAt: Date.now() };
      return value;
    })
    .catch((err: unknown) => {
      failedAt = Date.now();
      logger.error({ err }, 'Could not refresh exchange rates');
      throw err;
    })
    .finally(() => {
      inFlight = null;
    });
  // Callers that don't await it mustn't trigger an unhandled rejection
  inFlight.catch(() => undefined);
  return inFlight;
}

const unavailable = () => new ApiError(503, "Exchange rates aren't available right now");

export async function getRates(): Promise<ExchangeRates> {
  if (cached) {
    // Old rates are still good enough to show; refresh them behind the scenes
    if (Date.now() - cached.fetchedAt >= TTL_MS) refreshRates();
    return cached.value;
  }

  const loading = refreshRates();
  if (!loading) throw unavailable();
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), FIRST_LOAD_WAIT_MS).unref());
  const value = await Promise.race([loading, timeout]).catch(() => null);
  if (!value) throw unavailable();
  return value;
}
