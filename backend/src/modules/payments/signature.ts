import { createHmac, timingSafeEqual } from 'node:crypto';

/** Older than this (or from the future), a signed webhook is refused: a replayed copy can't be reused */
const SIGNATURE_WINDOW_S = 300;

/**
 * True when `header` (t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>">) signs this exact body with `secret`,
 * within the last 5 minutes. Compared in constant time. Cashly and Just2Pay both sign this way.
 */
export function timestampedSignatureValid(
  rawBody: Buffer,
  header: string | undefined,
  secret: string | undefined,
  nowMs = Date.now(),
): boolean {
  if (!secret || !header) return false;
  const parts = new Map(
    header.split(',').map((pair) => {
      const [k, ...v] = pair.trim().split('=');
      return [k, v.join('=')] as const;
    }),
  );
  const t = parts.get('t') ?? '';
  const v1 = (parts.get('v1') ?? '').toLowerCase();
  if (!/^\d{1,12}$/.test(t) || Math.abs(Math.floor(nowMs / 1000) - Number(t)) > SIGNATURE_WINDOW_S)
    return false;
  if (!/^[0-9a-f]{64}$/.test(v1)) return false;
  const expected = createHmac('sha256', secret).update(`${t}.`).update(rawBody).digest();
  return timingSafeEqual(expected, Buffer.from(v1, 'hex'));
}
