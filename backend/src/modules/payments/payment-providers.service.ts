import type { Prisma } from '@prisma/client';
import { publicUrl } from '../../config/env';
import { recordActivity } from '../../lib/activity';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import { getSettings } from '../settings/settings.service';
import { cashlyConfigured, cashlySandbox } from './cashly';
import { Just2PayError, just2payConfigured } from './just2pay';
import { CHECK_FOR_MS, just2payTakes, refreshAttempt, testMethods } from './just2pay.service';
import type { ListPaymentsQuery } from './payment-providers.schema';

/** The dashboard's view of the payment providers. Never a key or a secret, only whether they are set */

const HOUR_MS = 60 * 60 * 1000;
const WAITING = ['CREATING', 'OPEN', 'PROCESSING'] as const;

const lastEvent = (type: Prisma.StringFilter | string) =>
  prisma.paymentEvent.findFirst({
    where: { provider: 'JUST2PAY', type },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  });

export async function overview() {
  const [settings, accepts, ping, event, waitingEvents, open, issues] = await Promise.all([
    getSettings(),
    just2payTakes(),
    lastEvent('test.ping'),
    lastEvent({ startsWith: 'payment.' }),
    prisma.paymentEvent.count({
      where: {
        provider: 'JUST2PAY',
        processedAt: null,
        createdAt: { gt: new Date(Date.now() - CHECK_FOR_MS) },
      },
    }),
    prisma.paymentAttempt.count({ where: { provider: 'JUST2PAY', status: { in: [...WAITING] } } }),
    prisma.paymentAttempt.count({
      where: {
        provider: 'JUST2PAY',
        issue: { not: null },
        createdAt: { gt: new Date(Date.now() - 30 * 24 * HOUR_MS) },
      },
    }),
  ]);
  return {
    cashly: { configured: cashlyConfigured(), enabled: settings.cashlyEnabled, sandbox: cashlySandbox() },
    just2pay: {
      configured: just2payConfigured(),
      enabled: settings.just2payEnabled,
      sandbox: true,
      /** What the store offers through it now */
      accepts,
      webhookUrl: `${publicUrl}/api/v1/webhooks/just2pay`,
      lastPingAt: ping?.createdAt ?? null,
      lastPaymentEventAt: event?.createdAt ?? null,
      waitingEvents,
      open,
      issues,
    },
  };
}

/** Asks Just2Pay a harmless question with our key: does it work, and what can shoppers pay with? */
export async function testJust2Pay() {
  if (!just2payConfigured()) throw ApiError.badRequest('Just2Pay is not set up on this server');
  try {
    return { ok: true, accepts: await testMethods(), error: null };
  } catch (err) {
    if (!(err instanceof Just2PayError)) throw err;
    return { ok: false, accepts: null, error: err.code };
  }
}

const paymentSelect = {
  id: true,
  provider: true,
  status: true,
  merchantReference: true,
  sessionId: true,
  checkoutUrl: true,
  paymentId: true,
  amountPiasters: true,
  currency: true,
  reason: true,
  issue: true,
  expiresAt: true,
  checkedAt: true,
  createdAt: true,
} satisfies Prisma.PaymentAttemptSelect;
type Row = Prisma.PaymentAttemptGetPayload<{ select: typeof paymentSelect }>;

/** How the dashboard sees one card payment (never its page: whoever opens it can pay). All are simulated for now */
export const paymentView = ({ amountPiasters, checkoutUrl: _page, ...p }: Row) => ({
  ...p,
  amount: (amountPiasters / 100).toFixed(2),
  sandbox: true,
});
export const orderPaymentsInclude = {
  orderBy: { createdAt: 'desc' as const },
  take: 20,
  select: paymentSelect,
};

export async function listPayments(query: ListPaymentsQuery) {
  const where: Prisma.PaymentAttemptWhereInput = {
    ...(query.status && { status: query.status }),
    ...(query.issues && { issue: { not: null } }),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.paymentAttempt.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: { ...paymentSelect, order: { select: { id: true, number: true, status: true } } },
      ...toSkipTake(query),
    }),
    prisma.paymentAttempt.count({ where }),
  ]);
  return paginated(
    rows.map(({ order, ...p }) => ({ ...paymentView(p), order })),
    total,
    query,
  );
}

/** Staff ask about one payment now. An order is only ever paid by what Just2Pay itself answers */
export async function checkPayment(id: string) {
  const attempt = await prisma.paymentAttempt.findUnique({
    where: { id },
    include: { order: { select: { id: true, number: true } } },
  });
  if (!attempt) throw ApiError.notFound('Payment not found');
  if (!just2payConfigured()) throw ApiError.badRequest('Just2Pay is not set up on this server');
  if (!attempt.sessionId) throw ApiError.conflict('This payment page was never opened');
  const { order, ...row } = attempt;
  try {
    await refreshAttempt(row, 'check');
  } catch (err) {
    if (!(err instanceof Just2PayError)) throw err;
    throw new ApiError(502, `Just2Pay didn't answer (${err.code}). Try again in a minute`);
  }
  recordActivity({
    area: 'PAYMENT',
    action: 'payment.checked',
    message: `Asked Just2Pay about the payment of order #${order.number}`,
    target: { type: 'order', id: order.id, label: `#${order.number}` },
  });
  return paymentView(await prisma.paymentAttempt.findUniqueOrThrow({ where: { id }, select: paymentSelect }));
}
