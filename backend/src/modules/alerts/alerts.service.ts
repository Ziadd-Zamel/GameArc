import type { Prisma } from '@prisma/client';
import { env } from '../../config/env';
import { adminAlertEmail, type AlertLine } from '../../lib/emails/admin-alert';
import { logger } from '../../lib/logger';
import { sendMail } from '../../lib/mailer';
import { prisma } from '../../lib/prisma';
import { LOGIN_TOPUP } from '../orders/orders.offers';
import { providers } from '../overview/overview.service';

/**
 * Emails the store's owner (ALERT_EMAIL) about problems: failed and stuck orders, payment problems, failed
 * supplier syncs and low supplier balances. A background round reads what the activity log already recorded, so
 * no order, payment or request ever waits on it.
 * What was already sent is kept in the activity log itself (action `alert.sent`), so a restart repeats nothing.
 */

const TICK_MS = 2 * 60_000;
const FIRST_TICK_AFTER_MS = 90_000;
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** Asking the suppliers for balances is a call to each of them: hourly is enough */
const BALANCES_EVERY_MS = 60 * MINUTE_MS;
/** Same limits as the dashboard's "needs attention"; a login top-up may take up to an hour */
const STUCK_AFTER_MS = 30 * MINUTE_MS;
const LOGIN_STUCK_AFTER_MS = 60 * MINUTE_MS;
const WAITING_AFTER_MS = 10 * MINUTE_MS;
/** The mailbox also sends the customers' codes: alerts must never use up its daily limit */
export const MAX_ALERTS_PER_DAY = 30;
const BATCH = 100;

const SENT = 'alert.sent';

type Problem = AlertLine & {
  /** One problem is emailed once a day at most: the key says which problem it is */
  key: string;
};

const TITLES: Record<string, string> = {
  'order.failed': 'طلب مدفوع فشل تنفيذه',
  'order.no_codes': 'بطاقة مدفوعة وصلت بدون كود',
  'payment.invoice_failed': 'تعذّر إنشاء صفحة الدفع',
  'payment.not_verified': 'دفعة لم تُقبل',
  'payment.unmatched': 'دفعة بلا طلب',
  'payment.paid_twice': 'طلب دُفع مرتين',
  'payment.after_cancel': 'دفع بعد إلغاء الطلب',
  'checkout.held': 'دفعة تحتاج مراجعة',
  'provider.sync_failed': 'فشلت مزامنة أحد المزوّدين',
};
const AREA_TITLES: Record<string, string> = {
  ORDER: 'مشكلة في طلب',
  PAYMENT: 'مشكلة في الدفع',
  PROVIDER: 'مشكلة مع مزوّد',
};

/** Problems the rest of the API wrote to the activity log in the last day */
async function loggedProblems(since: Date): Promise<Problem[]> {
  const logs = await prisma.activityLog.findMany({
    where: { createdAt: { gt: since }, OR: [{ level: 'ERROR' }, { level: 'WARNING', area: 'PAYMENT' }] },
    orderBy: { createdAt: 'desc' },
    take: BATCH,
    select: { id: true, area: true, action: true, message: true, targetType: true, targetId: true },
  });
  const orderIds = logs.filter((l) => l.targetType === 'order' && l.targetId).map((l) => l.targetId!);
  const tests = orderIds.length
    ? await prisma.order.findMany({ where: { id: { in: orderIds }, isTest: true }, select: { id: true } })
    : [];
  const testIds = new Set(tests.map((o) => o.id));
  return logs
    .filter((l) => !(l.targetId && testIds.has(l.targetId)))
    .map((l) => ({
      // Each failure of an order counts (it may be retried and fail again); anything else once per thing it is about
      key: l.action === 'order.failed' ? l.id : `${l.action}:${l.targetId ?? ''}`,
      title: TITLES[l.action] ?? AREA_TITLES[l.area] ?? 'خطأ في النظام',
      detail: l.message,
    }));
}

/** Paid orders nobody is moving: nothing is logged about them, so they are looked up */
async function slowOrders(now: number): Promise<Problem[]> {
  const orders = await prisma.order.findMany({
    where: {
      isTest: false,
      OR: [
        { status: 'PROCESSING', updatedAt: { lt: new Date(now - STUCK_AFTER_MS) } },
        { status: 'PAID', paidAt: { lt: new Date(now - WAITING_AFTER_MS) } },
      ],
    },
    orderBy: { paidAt: 'asc' },
    take: BATCH,
    select: {
      id: true,
      number: true,
      status: true,
      updatedAt: true,
      checkoutData: true,
      productNameEn: true,
    },
  });
  return orders
    .filter((o) => {
      const login = (o.checkoutData as Record<string, unknown> | null)?.[LOGIN_TOPUP] === 'required';
      return o.status === 'PAID' || !login || now - o.updatedAt.getTime() > LOGIN_STUCK_AFTER_MS;
    })
    .map((o) =>
      o.status === 'PAID'
        ? {
            key: `waiting:${o.id}`,
            title: `طلب مدفوع لم يُرسل للمزوّد: #${o.number}`,
            detail: `Order #${o.number} (${o.productNameEn}) is paid but was not sent to a provider yet`,
          }
        : {
            key: `stuck:${o.id}`,
            title: `طلب متأخر عند المزوّد: #${o.number}`,
            detail: `Order #${o.number} (${o.productNameEn}) is still with the provider`,
          },
    );
}

async function lowBalances(): Promise<Problem[]> {
  const rows = await providers();
  return rows
    .filter((p) => p.low)
    .map((p) => ({
      key: `balance:${p.id}`,
      title: `رصيد ${p.name} منخفض`,
      detail: `${p.name} balance: ${p.balance} ${p.balanceCurrency ?? ''}`.trim(),
    }));
}

let lastBalances = 0;

/** One round. Returns how many problems were emailed */
export async function sendAlerts(to: string, { balances = true } = {}): Promise<number> {
  const now = Date.now();
  const dayAgo = new Date(now - DAY_MS);
  const [logged, slow, low, sent] = await Promise.all([
    loggedProblems(dayAgo),
    slowOrders(now),
    balances ? lowBalances() : [],
    prisma.activityLog.findMany({
      where: { action: SENT, area: 'STORE', createdAt: { gt: dayAgo } },
      select: { details: true },
    }),
  ]);
  if (sent.length >= MAX_ALERTS_PER_DAY) return 0;

  const known = new Set(sent.flatMap((s) => (s.details as { keys?: string[] } | null)?.keys ?? []));
  const fresh: Problem[] = [];
  for (const p of [...logged, ...slow, ...low]) {
    if (known.has(p.key)) continue;
    known.add(p.key);
    fresh.push(p);
  }
  if (!fresh.length) return 0;

  // Written first and taken back if the mail fails: a database problem can then never send the same mail in a loop
  const record = await prisma.activityLog.create({
    data: {
      area: 'STORE',
      action: SENT,
      message: `Emailed an alert about ${fresh.length} problem${fresh.length > 1 ? 's' : ''}`,
      details: { keys: fresh.map((p) => p.key) } satisfies Prisma.InputJsonObject,
    },
    select: { id: true },
  });
  try {
    await sendMail(adminAlertEmail({ to, lines: fresh, site: new URL(env.APP_URL).host }));
  } catch (err) {
    await prisma.activityLog.delete({ where: { id: record.id } });
    throw err;
  }
  return fresh.length;
}

/** Every two minutes, once per server (the cluster primary). Off without ALERT_EMAIL or a mail server */
export function startAlerts() {
  const to = env.ALERT_EMAIL;
  if (!to || !env.SMTP_HOST) {
    logger.info('Problem alerts by email are off (ALERT_EMAIL or SMTP_HOST not set)');
    return;
  }
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    const balances = Date.now() - lastBalances >= BALANCES_EVERY_MS;
    if (balances) lastBalances = Date.now();
    try {
      await sendAlerts(to, { balances });
    } catch (err) {
      logger.error({ err }, 'Problem alert failed');
    } finally {
      running = false;
    }
  };
  setTimeout(() => void run(), FIRST_TICK_AFTER_MS).unref();
  setInterval(() => void run(), TICK_MS).unref();
  logger.info('Problem alerts by email are on');
}
