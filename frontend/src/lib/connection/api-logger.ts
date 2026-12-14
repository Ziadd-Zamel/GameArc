import "server-only";

import { inspect } from "node:util";

/**
 * Logs every API call made by `api-client` to the Next.js server terminal (where `npm run dev` runs).
 *
 *   → POST /auth/admin/login  body: { email: 'admin@example.com', password: '[redacted]' }
 *   ← 401 POST /auth/admin/login  38ms  { error: { message: 'Invalid email or password' } }
 *
 * API_LOG in .env.local controls it: "full" (default in development: request and response bodies),
 * "basic" (default in production: method, path, status, time, no bodies), "off".
 * Secrets (passwords, tokens) are always replaced with "[redacted]".
 */

type Level = "off" | "basic" | "full";

const LEVEL: Level = (() => {
  const value = process.env.API_LOG;
  if (value === "off" || value === "basic" || value === "full") return value;
  return process.env.NODE_ENV === "production" ? "basic" : "full";
})();

/*
 * Secret fields: passwords, tokens, OTPs, and gift codes in any form (code, codes, giftCode, deliveredCodes, pin).
 * Codes that only describe something (regionCode, currencyCode...) stay visible.
 */
const SECRET_KEYS = /pass(word)?|token|secret|authorization|cookie|otp|pin$|codes?$/i;
const PLAIN_CODE_KEYS = /^(region|currency|dial|country|language|locale|status)codes?$/i;
const isSecret = (key: string) => SECRET_KEYS.test(key) && !PLAIN_CODE_KEYS.test(key);
const MAX_BODY_CHARS = 2000;

/** Copies the value with every secret field replaced, so it can be logged safely. */
function redact(value: unknown, depth = 0): unknown {
  if (depth > 6 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      isSecret(key) ? "[redacted]" : redact(inner, depth + 1),
    ]),
  );
}

function format(value: unknown) {
  if (value === undefined) return "";
  if (typeof FormData !== "undefined" && value instanceof FormData)
    return "[FormData]";
  const text = inspect(redact(value), {
    depth: 6,
    breakLength: 120,
    colors: process.stdout.isTTY,
  });
  return text.length > MAX_BODY_CHARS
    ? `${text.slice(0, MAX_BODY_CHARS)} …(${text.length - MAX_BODY_CHARS} more chars)`
    : text;
}

const color = (code: number, text: string) =>
  process.stdout.isTTY ? `\x1b[${code}m${text}\x1b[0m` : text;

export function logRequest(method: string, path: string, body: unknown) {
  if (LEVEL !== "full") return;
  console.log(
    `${color(36, "[api] →")} ${method} ${path}${body === undefined ? "" : `  body: ${format(body)}`}`,
  );
}

export function logResponse(
  method: string,
  path: string,
  status: number,
  startedAt: number,
  payload: unknown,
) {
  const failed = status === 0 || status >= 400;
  if (LEVEL === "off" || (LEVEL === "basic" && !failed)) return;

  const ms = `${Math.round(performance.now() - startedAt)}ms`;
  const statusText = status === 0 ? "ERR" : String(status);
  const tag = color(failed ? 31 : 32, `[api] ← ${statusText}`);
  const line = `${tag} ${method} ${path}  ${ms}`;
  const output =
    LEVEL === "full" && payload !== undefined
      ? `${line}  ${format(payload)}`
      : line;

  if (failed) console.error(output);
  else console.log(output);
}
