import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import { signatureValid, type ProviderPayment } from '../src/modules/payments/cashly';
import {
  NOT_PAID_IN_TIME,
  canPayOnline,
  checkUnpaidInvoices,
} from '../src/modules/payments/payments.service';
import { createOrder, createUser, createZone, prisma, resetDb, setSettings } from './helpers/db';
import { http } from './helpers/http';

/**
 * Cashly's authenticated API (GET /intention/:clientSecret), faked: what Cashly itself says about each page.
 * A page it doesn't know answers like a network failure.
 */
const cashly = vi.hoisted(() => ({ pages: new Map<string, unknown>(), calls: 0 }));
vi.mock('../src/modules/payments/cashly', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/payments/cashly')>();
  return {
    ...real,
    getPayment: vi.fn(async (token: string) => {
      cashly.calls++;
      const page = cashly.pages.get(token);
      if (!page) throw new Error('Cashly request failed (network)');
      return page;
    }),
  };
});
/** What Cashly reports for a page */
const cashlySays = (token: string, page: Partial<ProviderPayment> = {}) =>
  cashly.pages.set(token, {
    status: 'paid',
    amountPiasters: 15000,
    currency: null,
    merchantOrderId: null,
    ...page,
  });

// Fulfilment is woken only for verified payments, once: counted here instead of run
const fulfil = vi.hoisted(() => ({ wakes: 0 }));
vi.mock('../src/modules/orders/orders.fulfillment', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/orders/orders.fulfillment')>();
  return { ...real, wakeFulfillment: () => void fulfil.wakes++ };
});

const SECRET = process.env.CASHLY_WEBHOOK_SECRET!;
const WEBHOOK = '/api/v1/payments/cashly/webhook';

function sign(raw: string, opts: { secret?: string; at?: number } = {}) {
  const t = Math.floor((opts.at ?? Date.now()) / 1000);
  const v1 = createHmac('sha256', opts.secret ?? SECRET)
    .update(`${t}.${raw}`)
    .digest('hex');
  return `t=${t},v1=${v1}`;
}

/** What Cashly sends: the event, the page (client secret), our merchant order id, the amount in piasters */
function event(opts: { event?: string; token?: string; orderId?: string; piasters?: number | null }) {
  return JSON.stringify({
    event: opts.event ?? 'payment.confirmed',
    data: {
      ...(opts.token && { sessionToken: opts.token }),
      ...(opts.orderId && { merchantOrderId: `o_${opts.orderId}` }),
      ...(opts.piasters !== null && { receivedAmountPiasters: opts.piasters ?? 15000 }),
    },
  });
}

const send = (raw: string, signature?: string) => {
  const req = http('post', WEBHOOK).set('Content-Type', 'application/json');
  return (signature === undefined ? req : req.set('X-Cashly-Signature', signature)).send(raw);
};

let userId = '';
let zoneId = '';

/**
 * An order waiting on its Cashly page: 149.50 EGP, the page asked 150 (wallets pay whole pounds). Cashly reports
 * the page paid in full, for this order (unless the test says otherwise with cashlySays).
 */
async function unpaidOrder(extra: Partial<Parameters<typeof createOrder>[0]> = {}) {
  const order = await createOrder({
    userId,
    zoneId,
    status: 'PENDING_PAYMENT',
    totalPrice: '149.50',
    paymentInvoiceId: `ps_${Math.random().toString(36).slice(2)}`,
    paymentAmount: '150',
    ...extra,
  });
  if (order.paymentInvoiceId) cashlySays(order.paymentInvoiceId, { merchantOrderId: `o_${order.id}` });
  return order;
}

beforeEach(async () => {
  cashly.pages.clear();
  cashly.calls = 0;
  fulfil.wakes = 0;
  await resetDb();
  zoneId = (await createZone('EG', 'EGP')).id;
  userId = (await createUser({ zoneId })).id;
});

describe('webhook signature', () => {
  it('a correctly signed confirmation marks the order paid', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    const res = await send(raw, sign(raw));
    expect(res.status).toBe(200);
    const paid = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(paid.status).toBe('PAID');
    expect(paid.paidAt).not.toBeNull();
    expect(paid.paymentMethod).toBe('CASHLY');
    expect(paid.paymentRef).toBe(order.paymentInvoiceId);
  });

  it.each([
    ['no signature header', (_raw: string) => undefined],
    ['a garbage header', () => 'nonsense'],
    ['a signature made with another secret', (raw: string) => sign(raw, { secret: 'attacker-guess' })],
    [
      'a signature older than 5 minutes (replay)',
      (raw: string) => sign(raw, { at: Date.now() - 6 * 60_000 }),
    ],
    ['a signature from the future', (raw: string) => sign(raw, { at: Date.now() + 6 * 60_000 })],
  ])('refuses %s with 401 and changes nothing', async (_name, makeSignature) => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    const res = await send(raw, makeSignature(raw));
    expect(res.status).toBe(401);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
      'PENDING_PAYMENT',
    );
  });

  it('refuses a body changed after it was signed', async () => {
    const order = await unpaidOrder();
    const signedRaw = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: 100 });
    const tampered = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: 15000 });
    expect((await send(tampered, sign(signedRaw))).status).toBe(401);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
      'PENDING_PAYMENT',
    );
  });

  it('answers 400 to a signed body that is not JSON', async () => {
    const raw = '{not json';
    expect((await send(raw, sign(raw))).status).toBe(400);
  });

  it('signatureValid: accepts upper-case hex, refuses a wrong-length signature', () => {
    const raw = Buffer.from('{"a":1}');
    const t = Math.floor(Date.now() / 1000);
    const v1 = createHmac('sha256', SECRET).update(`${t}.`).update(raw).digest('hex');
    expect(signatureValid(raw, `t=${t},v1=${v1.toUpperCase()}`)).toBe(true);
    expect(signatureValid(raw, `t=${t},v1=${v1.slice(0, 62)}`)).toBe(false);
    expect(signatureValid(raw, `v1=${v1}`)).toBe(false);
  });
});

describe('duplicate webhooks', () => {
  it('a repeated confirmation changes nothing the second time', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    expect((await send(raw, sign(raw))).status).toBe(200);
    const first = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect((await send(raw, sign(raw))).status).toBe(200);
    const second = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(second.status).toBe('PAID');
    expect(second.paidAt).toEqual(first.paidAt);
    expect(second.updatedAt).toEqual(first.updatedAt);
  });

  it('parallel copies of the same confirmation pay the order once', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    const results = await Promise.all(Array.from({ length: 5 }, () => send(raw, sign(raw))));
    expect(results.every((r) => r.status === 200)).toBe(true);
    const paid = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(paid.status).toBe('PAID');
    expect(paid.paymentRef).toBe(order.paymentInvoiceId);
  });

  // Bug #4 (fixed): a copy that lost the race used to be treated as a payment after cancellation and wrote
  // "Paid through Cashly ... after it was cancelled" on the paid order. Now it re-reads the order and does nothing.
  it('parallel copies do not flag the paid order as "paid after it was cancelled"', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await Promise.all(Array.from({ length: 5 }, () => send(raw, sign(raw))));
    const paid = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(paid.adminNote).toBeNull();
  });
});

describe('payment amount', () => {
  it('less than the page asked: not accepted, the order waits with a note for an admin', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: 14999 }); // 149.99 < 150
    expect((await send(raw, sign(raw))).status).toBe(200);
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PENDING_PAYMENT');
    expect(after.paidAt).toBeNull();
    expect(after.paymentIssue).toMatch(/149\.99/);
  });

  it('exactly the asked amount or more is accepted', async () => {
    const exact = await unpaidOrder();
    const more = await unpaidOrder();
    for (const [order, piasters] of [
      [exact, 15000],
      [more, 15037], // InstaPay adds a few unique piasters
    ] as const) {
      const raw = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters });
      await send(raw, sign(raw));
      expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe('PAID');
    }
  });

  it('with no page amount saved, the order total rounded up is what must be paid', async () => {
    const order = await unpaidOrder({ paymentAmount: null, totalPrice: '149.50' });
    const short = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: 14950 }); // 149.50 < 150
    await send(short, sign(short));
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
      'PENDING_PAYMENT',
    );
  });

  // Bug #2 (fixed): a confirmation without an amount used to be accepted as is
  it('a confirmation without an amount is paid only when Cashly itself confirms the full amount', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: null });
    await send(raw, sign(raw));
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe('PAID');
    expect(cashly.calls).toBe(1);
  });

  it('a confirmation without an amount, and Cashly stating none either: not paid, reason kept', async () => {
    const order = await unpaidOrder();
    cashlySays(order.paymentInvoiceId!, { merchantOrderId: `o_${order.id}`, amountPiasters: null });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: null });
    expect((await send(raw, sign(raw))).status).toBe(200);
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PENDING_PAYMENT');
    expect(after.paidAt).toBeNull();
    expect(after.paymentIssue).toMatch(/amount/);
  });
});

describe('currency and where online payment applies', () => {
  const saved = { key: env.CASHLY_SECRET_KEY };
  afterEach(() => {
    env.CASHLY_SECRET_KEY = saved.key;
  });

  it('online payment is off while Cashly has no secret key (the test setup)', () => {
    expect(canPayOnline({ currency: 'EGP', isTest: false })).toBe(false);
  });

  it('with a live key: only EGP orders pay online, and test orders never do', () => {
    env.CASHLY_SECRET_KEY = 'dummy-live-key-for-tests';
    expect(canPayOnline({ currency: 'EGP', isTest: false })).toBe(true);
    expect(canPayOnline({ currency: 'SAR', isTest: false })).toBe(false);
    expect(canPayOnline({ currency: 'USD', isTest: false })).toBe(false);
    expect(canPayOnline({ currency: 'EGP', isTest: true })).toBe(false);
  });

  it('with a sandbox key, test orders pay on the sandbox page', () => {
    env.CASHLY_SECRET_KEY = 'sk_test_dummy_for_test';
    expect(canPayOnline({ currency: 'EGP', isTest: true })).toBe(true);
  });
});

describe('payment status and matching', () => {
  it.each(['payment.rejected', 'payment.expired', 'payment.pending_review'])(
    '%s leaves the order unpaid',
    async (name) => {
      const order = await unpaidOrder();
      const raw = event({ event: name, token: order.paymentInvoiceId!, orderId: order.id });
      expect((await send(raw, sign(raw))).status).toBe(200);
      expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
        'PENDING_PAYMENT',
      );
    },
  );

  it('an unknown event with an unknown status leaves the order unpaid', async () => {
    const order = await unpaidOrder();
    const raw = JSON.stringify({
      event: 'payment.something_new',
      data: { sessionToken: order.paymentInvoiceId, status: 'WHATEVER', receivedAmountPiasters: 15000 },
    });
    await send(raw, sign(raw));
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
      'PENDING_PAYMENT',
    );
  });

  it('a page token for one order with the merchant id of another pays neither', async () => {
    const a = await unpaidOrder();
    const b = await unpaidOrder();
    const raw = event({ token: a.paymentInvoiceId!, orderId: b.id });
    await send(raw, sign(raw));
    const statuses = await prisma.order.findMany({
      where: { id: { in: [a.id, b.id] } },
      select: { status: true },
    });
    expect(statuses.every((s) => s.status === 'PENDING_PAYMENT')).toBe(true);
  });

  it('an order Cashly never made a page for cannot be paid by naming its id', async () => {
    const order = await unpaidOrder({ paymentInvoiceId: null });
    const raw = event({ orderId: order.id });
    await send(raw, sign(raw));
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
      'PENDING_PAYMENT',
    );
  });

  it('a payment for no order of ours is acknowledged and changes nothing', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: 'ps_unknown' });
    expect((await send(raw, sign(raw))).status).toBe(200);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
      'PENDING_PAYMENT',
    );
  });

  it('an order cancelled for not being paid in time comes back as paid', async () => {
    const order = await unpaidOrder({ status: 'CANCELED', failureReason: NOT_PAID_IN_TIME });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PAID');
    expect(after.failureReason).toBeNull();
  });

  it('an order the customer cancelled stays cancelled, with a note so support refunds or delivers', async () => {
    const order = await unpaidOrder({ status: 'CANCELED' });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('CANCELED');
    expect(after.adminNote).toMatch(/after it was cancelled/);
  });

  it('an order already completed or refunded is never moved back to paid', async () => {
    for (const status of ['COMPLETED', 'REFUNDED', 'FAILED'] as const) {
      const order = await unpaidOrder({ status, paidAt: new Date() });
      const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
      await send(raw, sign(raw));
      expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(status);
    }
  });
});

describe('payment verification with Cashly (bug #2)', () => {
  const status = async (id: string) => (await prisma.order.findUniqueOrThrow({ where: { id } })).status;

  beforeEach(async () => {
    await setSettings({ autoFulfill: true });
  });

  it('a verified payment wakes fulfilment exactly once', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    expect(await status(order.id)).toBe('PAID');
    expect(fulfil.wakes).toBe(1);
  });

  it('Cashly confirming less than the page asked: not paid, no fulfilment', async () => {
    const order = await unpaidOrder();
    cashlySays(order.paymentInvoiceId!, { merchantOrderId: `o_${order.id}`, amountPiasters: 14999 });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: 15000 });
    await send(raw, sign(raw));
    expect(await status(order.id)).toBe('PENDING_PAYMENT');
    expect(fulfil.wakes).toBe(0);
  });

  it('a wrong currency, in the webhook or from Cashly: not paid', async () => {
    const a = await unpaidOrder();
    const rawA = JSON.stringify({
      event: 'payment.confirmed',
      data: {
        sessionToken: a.paymentInvoiceId,
        merchantOrderId: `o_${a.id}`,
        receivedAmountPiasters: 15000,
        currency: 'USD',
      },
    });
    await send(rawA, sign(rawA));
    const b = await unpaidOrder();
    cashlySays(b.paymentInvoiceId!, { merchantOrderId: `o_${b.id}`, currency: 'usd' });
    const rawB = event({ token: b.paymentInvoiceId!, orderId: b.id });
    await send(rawB, sign(rawB));
    for (const o of [a, b]) {
      const after = await prisma.order.findUniqueOrThrow({ where: { id: o.id } });
      expect(after.status).toBe('PENDING_PAYMENT');
      expect(after.paymentIssue).toMatch(/USD/);
    }
    expect(fulfil.wakes).toBe(0);
  });

  it('no currency anywhere (not in the payment, not on the invoice): not paid', async () => {
    const order = await unpaidOrder({ paymentCurrency: null });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PENDING_PAYMENT');
    expect(after.paymentIssue).toMatch(/currency/);
  });

  it('the stated currency matching the order is accepted, even with no invoice currency', async () => {
    const order = await unpaidOrder({ paymentCurrency: null });
    cashlySays(order.paymentInvoiceId!, { merchantOrderId: `o_${order.id}`, currency: 'EGP' });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    expect(await status(order.id)).toBe('PAID');
  });

  it('an invoice Cashly says belongs to another order: not paid', async () => {
    const order = await unpaidOrder();
    cashlySays(order.paymentInvoiceId!, { merchantOrderId: 'o_00000000-0000-4000-8000-000000000000' });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PENDING_PAYMENT');
    expect(after.paymentIssue).toMatch(/does not belong/);
  });

  it('a confirmed webhook that Cashly does not confirm (pending, unknown or expired): not paid', async () => {
    for (const st of ['unpaid', 'unknown', 'cancelled'] as const) {
      const order = await unpaidOrder();
      cashlySays(order.paymentInvoiceId!, { merchantOrderId: `o_${order.id}`, status: st });
      const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
      expect((await send(raw, sign(raw))).status).toBe(200);
      expect(await status(order.id)).toBe('PENDING_PAYMENT');
    }
    expect(fulfil.wakes).toBe(0);
  });

  it('Cashly unreachable: not paid, the webhook answers 500 so it is sent again, the reason is kept', async () => {
    const order = await unpaidOrder();
    cashly.pages.delete(order.paymentInvoiceId!);
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    expect((await send(raw, sign(raw))).status).toBe(500);
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PENDING_PAYMENT');
    expect(after.paymentIssue).toMatch(/couldn't be reached/);
    // Cashly answers on the retry: paid, and the old reason is cleared
    cashlySays(order.paymentInvoiceId!, { merchantOrderId: `o_${order.id}` });
    expect((await send(raw, sign(raw))).status).toBe(200);
    const paid = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(paid.status).toBe('PAID');
    expect(paid.paymentIssue).toBeNull();
  });

  it('a replaced page paid late is accepted only when Cashly says it was made for this order', async () => {
    const order = await unpaidOrder();
    cashlySays('ps_old_page', { merchantOrderId: `o_${order.id}` });
    const raw = event({ token: 'ps_old_page', orderId: order.id });
    await send(raw, sign(raw));
    expect(await status(order.id)).toBe('PAID');

    const other = await unpaidOrder();
    cashlySays('ps_old_page_2', { merchantOrderId: null });
    const raw2 = event({ token: 'ps_old_page_2', orderId: other.id });
    await send(raw2, sign(raw2));
    expect(await status(other.id)).toBe('PENDING_PAYMENT');
  });

  it('the status check (reconciliation) pays a verified order the webhook missed, and only that one', async () => {
    const saved = env.CASHLY_SECRET_KEY;
    env.CASHLY_SECRET_KEY = 'sk_live_test_only_dummy';
    try {
      const good = await unpaidOrder();
      const short = await unpaidOrder();
      cashlySays(short.paymentInvoiceId!, { merchantOrderId: `o_${short.id}`, amountPiasters: 100 });
      await checkUnpaidInvoices();
      expect(await status(good.id)).toBe('PAID');
      expect(await status(short.id)).toBe('PENDING_PAYMENT');
      expect(fulfil.wakes).toBe(1);
    } finally {
      env.CASHLY_SECRET_KEY = saved;
    }
  });
});

describe('duplicate and concurrent webhooks (bug #4)', () => {
  beforeEach(async () => {
    await setSettings({ autoFulfill: true });
  });

  it('ten parallel copies: paid once, fulfilment woken once, no note, no issue', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    const results = await Promise.all(Array.from({ length: 10 }, () => send(raw, sign(raw))));
    expect(results.every((r) => r.status === 200)).toBe(true);
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PAID');
    expect(after.adminNote).toBeNull();
    expect(after.paymentIssue).toBeNull();
    expect(fulfil.wakes).toBe(1);
  });

  it('a late copy after the order was delivered changes nothing and wakes nothing', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    await prisma.order.update({ where: { id: order.id }, data: { status: 'COMPLETED' } });
    await send(raw, sign(raw));
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('COMPLETED');
    expect(after.adminNote).toBeNull();
    expect(fulfil.wakes).toBe(1);
  });

  it('a second, different page paid for an already-paid order is flagged once for a refund; delivered once', async () => {
    const order = await unpaidOrder();
    const first = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(first, sign(first));
    const other = 'ps_second_page';
    cashlySays(other, { merchantOrderId: `o_${order.id}` });
    const second = event({ token: other, orderId: order.id });
    const results = await Promise.all(Array.from({ length: 5 }, () => send(second, sign(second))));
    expect(results.every((r) => r.status === 200)).toBe(true);
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PAID');
    expect(after.paymentRef).toBe(order.paymentInvoiceId);
    expect(after.paymentIssue).toMatch(/Paid twice/);
    expect(fulfil.wakes).toBe(1);
    expect(await prisma.activityLog.count({ where: { action: 'payment.paid_twice' } })).toBeLessThanOrEqual(
      1,
    );
  });

  it('an order marked paid by hand, then confirmed by Cashly: support is asked to check, not told to refund', async () => {
    const order = await unpaidOrder();
    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'PAID', paidAt: new Date(), paymentMethod: 'CASH', paymentRef: 'receipt 42' },
    });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(raw, sign(raw));
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('PAID');
    expect(after.paymentIssue).toMatch(/^Marked paid by hand, and Cashly also confirms/);
    expect(fulfil.wakes).toBe(0);
  });

  it("a second page that is not provably this order's, or not paid, is not counted as a double payment", async () => {
    const order = await unpaidOrder();
    const first = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await send(first, sign(first));
    cashlySays('ps_someone_else', { merchantOrderId: 'o_another-order' });
    cashlySays('ps_unpaid', { status: 'unpaid', merchantOrderId: `o_${order.id}` });
    for (const token of ['ps_someone_else', 'ps_unpaid']) {
      const raw = event({ token, orderId: order.id });
      await send(raw, sign(raw));
    }
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.paymentIssue).toBeNull();
  });

  it('a genuine payment after a real cancellation is still flagged, once, even with parallel copies', async () => {
    const order = await unpaidOrder({ status: 'CANCELED' });
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
    await Promise.all(Array.from({ length: 5 }, () => send(raw, sign(raw))));
    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe('CANCELED');
    expect(after.paidAt).toBeNull();
    expect(after.adminNote).toMatch(/after it was cancelled/);
    expect(fulfil.wakes).toBe(0);
    const notes = await prisma.activityLog.count({ where: { action: 'payment.after_cancel' } });
    expect(notes).toBeLessThanOrEqual(1);
  });
});

describe('test and live payments never cross (one signing secret for both)', () => {
  const status = async (id: string) => (await prisma.order.findUniqueOrThrow({ where: { id } })).status;
  const withMode = (order: { id: string; paymentInvoiceId: string | null }, mode: string) =>
    JSON.stringify({
      event: 'payment.confirmed',
      data: {
        sessionToken: order.paymentInvoiceId,
        merchantOrderId: `o_${order.id}`,
        mode,
        receivedAmountPiasters: 15000,
      },
    });

  it('a live server ignores a signed TEST webhook: acknowledged (no resend), unpaid, nothing woken', async () => {
    const order = await unpaidOrder();
    const raw = withMode(order, 'TEST');
    const res = await send(raw, sign(raw));
    expect(res.status).toBe(200);
    expect(await status(order.id)).toBe('PENDING_PAYMENT');
    expect(fulfil.wakes).toBe(0);
    expect(cashly.calls).toBe(0);
  });

  it('a live server pays a LIVE webhook', async () => {
    const order = await unpaidOrder();
    const raw = withMode(order, 'live');
    expect((await send(raw, sign(raw))).status).toBe(200);
    expect(await status(order.id)).toBe('PAID');
  });

  it('a sandbox server ignores a signed LIVE webhook', async () => {
    const saved = env.CASHLY_SECRET_KEY;
    env.CASHLY_SECRET_KEY = 'sk_test_dummy_for_test';
    try {
      const order = await unpaidOrder();
      const raw = withMode(order, 'LIVE');
      expect((await send(raw, sign(raw))).status).toBe(200);
      expect(await status(order.id)).toBe('PENDING_PAYMENT');
    } finally {
      env.CASHLY_SECRET_KEY = saved;
    }
  });

  it('a page Cashly reports in the other mode is not paid, by webhook or by the status check', async () => {
    const saved = env.CASHLY_SECRET_KEY;
    env.CASHLY_SECRET_KEY = 'sk_live_test_only_dummy';
    try {
      const order = await unpaidOrder();
      cashlySays(order.paymentInvoiceId!, { merchantOrderId: `o_${order.id}`, mode: 'TEST' });
      const raw = event({ token: order.paymentInvoiceId!, orderId: order.id });
      await send(raw, sign(raw));
      await checkUnpaidInvoices();
      expect(await status(order.id)).toBe('PENDING_PAYMENT');
      expect(fulfil.wakes).toBe(0);
    } finally {
      env.CASHLY_SECRET_KEY = saved;
    }
  });
});
