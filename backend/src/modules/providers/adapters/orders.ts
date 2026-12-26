import { Prisma } from '@prisma/client';
import type { OrderResult, OrderState, ServerOption } from './types';
import { ProviderError } from './utils';

/** Shared by the adapters' order calls */

export function result(state: OrderState, extra: Partial<OrderResult> = {}): OrderResult {
  return {
    state,
    providerOrderId: null,
    codes: [],
    price: null,
    currency: null,
    ...extra,
    error: extra.error ? extra.error.slice(0, 500) : null,
  };
}

/**
 * A write (create / pay) that threw. No answer, or a 5xx, may still have bought it: UNKNOWN.
 * A 4xx is the provider saying no before charging: REJECTED.
 */
export function writeFailure(err: unknown, providerOrderId: string | null = null): OrderResult {
  const message = err instanceof Error ? err.message : 'request failed';
  const status = err instanceof ProviderError ? err.status : undefined;
  const rejected = status !== undefined && status >= 400 && status < 500 && status !== 408 && status !== 429;
  return result(rejected ? 'REJECTED' : 'UNKNOWN', { providerOrderId, error: message });
}

/** The live price is higher than the synced one by more than maxIncreasePct */
export function priceJumped(live: string, expected: string | null, maxIncreasePct: number): boolean {
  if (expected === null || Number(expected) <= 0) return false;
  return Number(live) > Number(expected) * (1 + maxIncreasePct / 100) + 1e-9;
}

/** Exact: a unit price × units, and a total ÷ units */
export const times = (price: string, units: number) => new Prisma.Decimal(price).mul(units).toString();
export const perUnit = (total: string, units: number) => new Prisma.Decimal(total).div(units).toString();

export const codesFrom = (...values: unknown[]): string[] =>
  values
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((v): v is string => typeof v === 'string' && v.trim() !== '')
    .map((v) => v.trim());

/**
 * Server lists come in a few shapes: {"Europe": "os_euro"}, ["Asia", …], [{name|label, id|value|code}].
 * All become [{label, value}]. The limit only guards against a broken answer: some games have over 500 servers.
 */
export function serverOptions(value: unknown): ServerOption[] {
  const out: ServerOption[] = [];
  if (Array.isArray(value)) {
    for (const v of value) {
      if (typeof v === 'string' || typeof v === 'number') out.push({ label: String(v), value: String(v) });
      else if (typeof v === 'object' && v !== null) {
        const o = v as Record<string, unknown>;
        const val = o.value ?? o.id ?? o.code ?? o.server_id;
        const label = o.label ?? o.name ?? o.title ?? val;
        if ((typeof val === 'string' || typeof val === 'number') && label !== undefined)
          out.push({ label: String(label), value: String(val) });
      }
    }
  } else if (typeof value === 'object' && value !== null) {
    for (const [label, v] of Object.entries(value)) {
      if (typeof v === 'string' || typeof v === 'number') out.push({ label, value: String(v) });
    }
  }
  return out.filter((s) => s.value.trim() !== '').slice(0, 5000);
}
