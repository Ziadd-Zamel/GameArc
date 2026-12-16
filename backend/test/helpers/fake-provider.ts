import { vi } from 'vitest';
import type {
  CheckOrderInput,
  OrderResult,
  PlaceOrderInput,
  ProviderAdapter,
  ProviderConfig,
} from '../../src/modules/providers/adapters/types';

export const result = (state: OrderResult['state'], extra: Partial<OrderResult> = {}): OrderResult => ({
  state,
  providerOrderId: extra.providerOrderId ?? `P-${Math.random().toString(36).slice(2, 10)}`,
  codes: extra.codes ?? [],
  price: extra.price ?? null,
  currency: extra.currency ?? null,
  error: extra.error ?? null,
});

/**
 * A stand-in supplier: answers what the test tells it to and records every call. Used in place of the real
 * adapters (which would call the suppliers' APIs) through vi.mock of providers/adapters.
 */
export function fakeAdapter(opts: { noTestMode?: boolean; testOnly?: boolean } = {}) {
  let onPlace: (input: PlaceOrderInput) => Promise<OrderResult> | OrderResult = () =>
    result('COMPLETED', { codes: ['FAKE-CODE-1'] });
  let onCheck: (input: CheckOrderInput) => Promise<OrderResult> | OrderResult = () => result('PROCESSING');

  const placeOrder = vi.fn(async (_config: ProviderConfig, input: PlaceOrderInput) => onPlace(input));
  const checkOrder = vi.fn(async (_config: ProviderConfig, input: CheckOrderInput) => onCheck(input));

  const adapter: ProviderAdapter = {
    noTestMode: opts.noTestMode,
    ...(opts.testOnly && { testOnly: () => true }),
    isConfigured: () => true,
    // eslint-disable-next-line require-yield
    fetchCatalog: async function* () {
      return;
    },
    placeOrder,
    checkOrder,
  };
  return {
    adapter,
    placeOrder,
    checkOrder,
    answerPlace(fn: typeof onPlace) {
      onPlace = fn;
    },
    answerCheck(fn: typeof onCheck) {
      onCheck = fn;
    },
  };
}
