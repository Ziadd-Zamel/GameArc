import "server-only";

/**
 * Logs API calls in development only, in the server terminal. Secrets (passwords, tokens, codes, OTPs, gift card
 * codes) are masked, so a log can be pasted anywhere.
 */
const enabled = process.env.NODE_ENV !== "production" && process.env.API_LOG !== "off";

const SECRET = /pass(word)?|token|otp|^code$|^codes$|authorization|cookie/i;

function redact(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.slice(0, 5).map((v) => redact(v, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [k, SECRET.test(k) ? "***" : redact(v, depth + 1)]),
  );
}

const short = (value: unknown) => {
  if (value === undefined) return "";
  const text = JSON.stringify(redact(value));
  return text.length > 300 ? `${text.slice(0, 300)}…` : text;
};

export function logRequest(method: string, path: string, body?: unknown) {
  if (!enabled) return;
  console.info(`[api] → ${method} ${path} ${body instanceof FormData ? "(form data)" : short(body)}`);
}

export function logResponse(
  method: string,
  path: string,
  status: number,
  startedAt: number,
  payload?: unknown,
) {
  if (!enabled) return;
  const ms = Math.round(performance.now() - startedAt);
  const line = `[api] ← ${status || "ERR"} ${method} ${path} ${ms}ms`;
  if (status === 0 || status >= 400) console.warn(`${line} ${short(payload)}`);
  else console.info(line);
}
