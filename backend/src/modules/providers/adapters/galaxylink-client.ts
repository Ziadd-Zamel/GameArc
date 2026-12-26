import { createHash } from 'node:crypto';
import { env } from '../../../config/env';
import { ProviderError, createThrottle, isObject, requestJson, str } from './utils';

/** The signed-in connection to GalaxyLink's API, shared by its catalogue, orders and Steam gifts */
export const NAME = 'GalaxyLink';

/** No published rate limit: keep calls spaced, and wait out a -9 when it comes anyway */
const throttle = createThrottle(300);
const RATE_LIMIT_WAITS_MS = [5_000, 15_000, 30_000];

const TOKEN_ERRORS = new Set([-6, -8]);

let cachedToken: { value: string; renewAt: number } | null = null;

export class GalaxyLinkError extends ProviderError {
  constructor(
    readonly code: number,
    message: string,
  ) {
    super(NAME, message);
  }
}

/** `{code, message}`: 0 is success */
function checkCode(body: unknown): Record<string, unknown> {
  if (!isObject(body)) throw new ProviderError(NAME, 'unexpected answer');
  const code = typeof body.code === 'number' ? body.code : Number(body.code ?? 0);
  if (code !== 0) {
    const message = str(body.message);
    throw new GalaxyLinkError(code, message ? `${message} (code ${code})` : `error code ${code}`);
  }
  return body;
}

async function getToken(base: string): Promise<string> {
  if (cachedToken && cachedToken.renewAt > Date.now()) return cachedToken.value;

  const clientId = Number(env.GALAXYLINK_CLIENT_ID);
  if (!Number.isInteger(clientId)) throw new ProviderError(NAME, 'GALAXYLINK_CLIENT_ID must be a number');
  const timestamp = Math.floor(Date.now() / 1000);
  // GalaxyLink's API defines this exact signature, SHA256(api_key + timestamp). It signs one request; nothing is stored
  const sign = createHash('sha256')
    .update(`${env.GALAXYLINK_API_KEY ?? ''}${timestamp}`)
    .digest('hex');

  const body = checkCode(
    await requestJson(
      NAME,
      `${base}/auth/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, timestamp, sign }),
      },
      { throttle },
    ),
  );
  const token = str(body.token);
  if (!token) throw new ProviderError(NAME, 'the auth answer had no token');

  // Renew 5 minutes before valid_thru (2 hours by the docs)
  const validThru = Date.parse(str(body.valid_thru) ?? '');
  const expiresAt = Number.isFinite(validThru) ? validThru : Date.now() + 2 * 60 * 60 * 1000;
  cachedToken = { value: token, renewAt: expiresAt - 5 * 60 * 1000 };
  return token;
}

/** An authorized GET. A rejected token is renewed once; a rate limit is waited out. */
export function get(
  base: string,
  path: string,
  params: Record<string, string | number> = {},
  options: { quick?: boolean } = {},
) {
  return call(base, path, { params, ...options });
}

/** One short try: a customer at checkout, or other orders, wait for the answer */
const QUICK = { timeoutMs: 10_000, retry: false };

/**
 * An authorized call. A rejected token is renewed once and a rate limit is waited out: both are refused before
 * anything happens, so even an order can be sent again. A lost connection on a write is never retried.
 */
export async function call(
  base: string,
  path: string,
  {
    params = {},
    body,
    read,
    quick,
  }: { params?: Record<string, string | number>; body?: unknown; read?: boolean; quick?: boolean },
) {
  const url = new URL(`${base}${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  const init = (token: string): RequestInit =>
    body === undefined
      ? { headers: { 'X-Access-Token': token } }
      : {
          method: 'POST',
          headers: { 'X-Access-Token': token, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        };

  let renewed = false;
  for (let attempt = 0; ; attempt++) {
    const token = await getToken(base);
    try {
      return checkCode(
        await requestJson(NAME, url.toString(), init(token), { throttle, read, ...(quick && QUICK) }),
      );
    } catch (err) {
      if (!(err instanceof GalaxyLinkError)) throw err;
      if (TOKEN_ERRORS.has(err.code) && !renewed) {
        cachedToken = null;
        renewed = true;
        continue;
      }
      const wait = RATE_LIMIT_WAITS_MS[attempt];
      if (err.code === -9 && wait !== undefined && !quick) {
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }
      throw err;
    }
  }
}
