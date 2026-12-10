import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env';
import { isObject, requestJson, str } from '../providers/adapters/utils';

/**
 * Daffaa (daffaa.net): the customer pays an invoice by e-wallet (Vodafone, Etisalat, Orange, WE) or InstaPay,
 * straight into our accounts; Daffaa's app reads the payment SMS and tells us through a signed webhook.
 *
 *   POST /api/external/invoices/create        {store_key, amount, reference, return_url, callback_url} → {hash, pay_url}
 *   GET  /api/external/invoices/{hash}/status ?store_key=…                                       → {status: unpaid|paid|cancelled}
 *   Webhook: POST callback_url, raw JSON {event: "invoice.paid", hash, reference, amount, status, …},
 *            header X-Daffaa-Signature = hex HMAC-SHA256 of the raw body keyed with the store key.
 *
 * From Daffaa's developer posts (no formal reference is published), so answers are read loosely:
 * the invoice may come wrapped ({invoice: {…}} / {data: {…}}) and statuses as words or numbers.
 * The keys are only sent in the request headers/body, never logged.
 */

const NAME = 'daffaa';

export const daffaaConfigured = () => Boolean(env.DAFFAA_API_KEY && env.DAFFAA_STORE_KEY);

const base = () => env.DAFFAA_BASE_URL.replace(/\/+$/, '');

/** {invoice: {…}}, {data: {…}} or the object itself */
function unwrap(body: unknown): Record<string, unknown> {
  if (!isObject(body)) return {};
  for (const key of ['invoice', 'data', 'result']) {
    const inner = body[key];
    if (isObject(inner)) return inner;
  }
  return body;
}

export type InvoiceStatus = 'paid' | 'unpaid' | 'cancelled' | 'unknown';

/** "paid" / "unpaid" / "cancelled", or the numbers some of Daffaa's docs use (1 or 3 = paid) */
export function invoiceStatus(value: unknown): InvoiceStatus {
  const s = String(value ?? '')
    .trim()
    .toLowerCase();
  if (['paid', 'confirmed', 'completed', 'success', '1', '3'].includes(s)) return 'paid';
  if (['unpaid', 'pending', 'waiting', '0'].includes(s)) return 'unpaid';
  if (['cancelled', 'canceled', 'expired', 'failed', '2'].includes(s)) return 'cancelled';
  return 'unknown';
}

export async function createInvoice(input: {
  amount: number;
  reference: string;
  returnUrl: string;
  callbackUrl: string;
}): Promise<{ hash: string; payUrl: string }> {
  const body = await requestJson(NAME, `${base()}/api/external/invoices/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': env.DAFFAA_API_KEY ?? '' },
    body: JSON.stringify({
      store_key: env.DAFFAA_STORE_KEY,
      amount: input.amount,
      reference: input.reference,
      return_url: input.returnUrl,
      callback_url: input.callbackUrl,
    }),
  });
  const invoice = unwrap(body);
  const hash = str(invoice.hash, invoice.id, invoice.invoice_hash);
  const payUrl = str(invoice.pay_url, invoice.payUrl, invoice.url, invoice.payment_url);
  if (!hash || !payUrl) throw new Error('Daffaa answered without an invoice link');
  return { hash, payUrl };
}

export async function getInvoice(hash: string): Promise<{ status: InvoiceStatus; amount: number | null }> {
  const query = new URLSearchParams({ store_key: env.DAFFAA_STORE_KEY ?? '' });
  const body = await requestJson(
    NAME,
    `${base()}/api/external/invoices/${encodeURIComponent(hash)}/status?${query}`,
    { headers: { 'X-API-KEY': env.DAFFAA_API_KEY ?? '' } },
  );
  const invoice = unwrap(body);
  const amount = Number(invoice.amount ?? invoice.paid_amount);
  return { status: invoiceStatus(invoice.status), amount: Number.isFinite(amount) ? amount : null };
}

/** True when the webhook body was signed with our store key. Compared in constant time. */
export function signatureValid(rawBody: Buffer, signature: string | undefined): boolean {
  if (!env.DAFFAA_STORE_KEY || !signature) return false;
  const expected = createHmac('sha256', env.DAFFAA_STORE_KEY).update(rawBody).digest('hex');
  const received = signature
    .trim()
    .toLowerCase()
    .replace(/^sha256=/, '');
  return received.length === expected.length && timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}

export type WebhookEvent = {
  hash: string | null;
  reference: string | null;
  amount: number | null;
  status: InvoiceStatus;
};

export function parseWebhook(body: unknown): WebhookEvent {
  const e = unwrap(body);
  const amount = Number(e.amount ?? e.paid_amount);
  // An "invoice.paid" event counts as paid even if it carries no status field
  const event = isObject(body) ? String(body.event ?? '') : '';
  const status =
    e.status !== undefined ? invoiceStatus(e.status) : event.endsWith('.paid') ? 'paid' : 'unknown';
  return {
    hash: str(e.hash, e.invoice_hash) ?? null,
    reference: str(e.reference) ?? null,
    amount: Number.isFinite(amount) ? amount : null,
    status,
  };
}
