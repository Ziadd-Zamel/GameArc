import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '../src/config/env';
import { signatureValid } from '../src/modules/payments/cashly';
import { NOT_PAID_IN_TIME, canPayOnline } from '../src/modules/payments/payments.service';
import { createOrder, createUser, createZone, prisma, resetDb } from './helpers/db';
import { http } from './helpers/http';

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

/** An order waiting on its Cashly page: 149.50 EGP, the page asked 150 (wallets pay whole pounds) */
const unpaidOrder = (extra: Partial<Parameters<typeof createOrder>[0]> = {}) =>
  createOrder({
    userId,
    zoneId,
    status: 'PENDING_PAYMENT',
    totalPrice: '149.50',
    paymentInvoiceId: `ps_${Math.random().toString(36).slice(2)}`,
    paymentAmount: '150',
    ...extra,
  });

beforeEach(async () => {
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

  // BUG (reported, not fixed here): a copy that loses the race reads the order as unpaid, its update then matches
  // nothing, and it is treated as a payment after cancellation: it writes "Paid through Cashly ... after it was
  // cancelled. Refund or deliver it." on the paid order and logs a warning. Support could refund or deliver twice.
  // it.fails: this passes while the bug exists; once fixed, change it to a normal it().
  it.fails('parallel copies do not flag the paid order as "paid after it was cancelled"', async () => {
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
    expect(after.adminNote).toMatch(/149\.99/);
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

  it('KNOWN GAP (see report): a confirmation that carries no amount at all is accepted', async () => {
    const order = await unpaidOrder();
    const raw = event({ token: order.paymentInvoiceId!, orderId: order.id, piasters: null });
    await send(raw, sign(raw));
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe('PAID');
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
