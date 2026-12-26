import type { OrderStatus, Prisma } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { type ExchangeRates, getRates } from '../exchange-rates/exchange-rates.service';
import {
  fromGiftCard,
  fromTopup,
  giftCardSelect,
  type OfferView,
  topupSelect,
  usable,
} from '../products/packages.service';
import { getAdapter, supportedProviderSlugs } from '../providers/adapters';
import { getBalance } from '../providers/providers.service';
import { getSettings } from '../settings/settings.service';

/**
 * The dashboard's home: today's numbers, what needs the admin's attention, prices that lose money,
 * provider balances and the latest activity. Everything is read from our database, except provider
 * balances, which are asked again when the page opens and the last answer is older than BALANCE_TTL_MS.
 */

const STORE_TZ = 'Africa/Cairo';
/** Money that came in: paid orders, whether delivered yet or not */
const PAID_STATUSES: OrderStatus[] = ['PAID', 'PROCESSING', 'COMPLETED'];
/** An order still with a provider after this long is stuck */
const STUCK_AFTER_MS = 30 * 60_000;
/** A paid order nobody sent after this long is waiting on the admin */
const WAITING_AFTER_MS = 10 * 60_000;
const BALANCE_TTL_MS = 10 * 60_000;
/** How long the page waits for fresh balances before showing the last known ones */
const BALANCE_WAIT_MS = 4_000;
/** Below this margin a price is "thin" */
const THIN_MARGIN_PCT = 5;
const LIST_LIMIT = 15;
const DAY_MS = 864e5;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Midnight in the store's time zone, `daysAgo` days back */
function storeMidnight(daysAgo = 0) {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone: STORE_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const utcMidnight = new Date(`${ymd}T00:00:00Z`);
  const offset =
    new Intl.DateTimeFormat('en-US', { timeZone: STORE_TZ, timeZoneName: 'longOffset' })
      .formatToParts(utcMidnight)
      .find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
  const m = /GMT([+-])(\d{2}):(\d{2})/.exec(offset);
  const offsetMs = m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) * 60_000 : 0;
  return new Date(utcMidnight.getTime() - offsetMs - daysAgo * DAY_MS);
}

// ── Numbers ─────────────────────────────────────────────────────────────

type MoneyLine = { currency: string; sales: number; orders: number; profit: number | null };

async function periodStats(since: Date, rates: ExchangeRates | null) {
  const real: Prisma.OrderWhereInput = { isTest: false, createdAt: { gte: since } };
  const [paid, delivered, counts, customers] = await Promise.all([
    prisma.order.groupBy({
      by: ['currency'],
      where: { ...real, status: { in: PAID_STATUSES } },
      _sum: { totalPrice: true },
      _count: { _all: true },
    }),
    // Profit is only known for delivered orders: what the customer paid minus what the providers charged
    prisma.order.groupBy({
      by: ['currency'],
      where: { ...real, status: 'COMPLETED', costUsd: { not: null } },
      _sum: { totalPrice: true, costUsd: true },
    }),
    prisma.order.groupBy({ by: ['status'], where: real, _count: { _all: true } }),
    prisma.user.count({ where: { role: 'USER', createdAt: { gte: since } } }),
  ]);

  const money: MoneyLine[] = paid
    .map((row) => {
      const done = delivered.find((d) => d.currency === row.currency);
      const rate = row.currency === 'USD' ? 1 : rates?.rates[row.currency.toUpperCase()];
      const profit =
        done && rate
          ? round2(Number(done._sum.totalPrice ?? 0) - Number(done._sum.costUsd ?? 0) * rate)
          : done
            ? null
            : 0;
      return {
        currency: row.currency,
        sales: round2(Number(row._sum.totalPrice ?? 0)),
        orders: row._count._all,
        profit,
      };
    })
    .sort((a, b) => b.sales - a.sales);

  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c._count._all])) as Partial<
    Record<OrderStatus, number>
  >;
  return {
    money,
    orders: Object.values(byStatus).reduce((a, b) => a + (b ?? 0), 0),
    paidOrders: PAID_STATUSES.reduce((a, s) => a + (byStatus[s] ?? 0), 0),
    completed: byStatus.COMPLETED ?? 0,
    failed: byStatus.FAILED ?? 0,
    newCustomers: customers,
  };
}

// ── Price watch ─────────────────────────────────────────────────────────

type PriceRow = {
  packageId: string;
  productId: string;
  productNameEn: string;
  productNameAr: string;
  packageNameEn: string;
  packageNameAr: string;
  region: string;
  zone: string;
  currency: string;
  price: number;
  cost: number;
  profit: number;
  marginPct: number;
  provider: string;
};

type NoStockRow = Omit<
  PriceRow,
  'zone' | 'currency' | 'price' | 'cost' | 'profit' | 'marginPct' | 'provider'
> & {
  /** How many provider items are linked: 0 = none linked, more = all out of stock */
  linked: number;
};

async function priceWatch(rates: ExchangeRates | null) {
  const packs = await prisma.productPackage.findMany({
    where: { isActive: true, productRegion: { isActive: true, product: { isActive: true } } },
    select: {
      id: true,
      nameEn: true,
      nameAr: true,
      deliverTimes: true,
      productRegion: {
        select: {
          region: { select: { code: true } },
          product: { select: { id: true, nameEn: true, nameAr: true } },
        },
      },
      prices: { select: { price: true, zone: { select: { code: true, currencyCode: true } } } },
      offers: { select: { topup: { select: topupSelect }, giftCard: { select: giftCardSelect } } },
    },
  });

  const atLoss: PriceRow[] = [];
  const thin: PriceRow[] = [];
  const noStock: NoStockRow[] = [];
  let watched = 0;

  for (const pack of packs) {
    if (!pack.prices.length) continue; // not on sale in any zone
    watched += 1;
    const base = {
      packageId: pack.id,
      productId: pack.productRegion.product.id,
      productNameEn: pack.productRegion.product.nameEn,
      productNameAr: pack.productRegion.product.nameAr,
      packageNameEn: pack.nameEn,
      packageNameAr: pack.nameAr,
      region: pack.productRegion.region.code,
    };
    const offers: OfferView[] = pack.offers.map((o) =>
      o.topup ? fromTopup(o.topup, rates) : fromGiftCard(o.giftCard!, rates),
    );
    const best = offers.filter(usable).sort((a, b) => a.priceUsd! - b.priceUsd!)[0];
    if (!best) {
      noStock.push({ ...base, linked: offers.length });
      continue;
    }
    for (const p of pack.prices) {
      const currency = p.zone.currencyCode.toUpperCase();
      const rate = currency === 'USD' ? 1 : rates?.rates[currency];
      if (!rate) continue;
      const price = Number(p.price);
      const cost = round2(best.priceUsd! * pack.deliverTimes * rate);
      const profit = round2(price - cost);
      const marginPct = price > 0 ? Math.round((profit / price) * 1000) / 10 : -100;
      const row = {
        ...base,
        zone: p.zone.code,
        currency,
        price,
        cost,
        profit,
        marginPct,
        provider: best.provider.name,
      };
      if (profit < 0) atLoss.push(row);
      else if (marginPct < THIN_MARGIN_PCT) thin.push(row);
    }
  }

  atLoss.sort((a, b) => a.marginPct - b.marginPct);
  thin.sort((a, b) => a.marginPct - b.marginPct);
  return {
    watched,
    thinMarginPct: THIN_MARGIN_PCT,
    ratesUpdatedAt: rates?.updatedAt ?? null,
    atLoss: { total: atLoss.length, rows: atLoss.slice(0, LIST_LIMIT) },
    thin: { total: thin.length, rows: thin.slice(0, LIST_LIMIT) },
    noStock: { total: noStock.length, rows: noStock.slice(0, LIST_LIMIT) },
  };
}

// ── Providers ───────────────────────────────────────────────────────────

let refreshing: Promise<unknown> | null = null;

/** Asks providers whose known balance is old for a new one; waits a little, never fails the page */
async function refreshBalances() {
  if (!refreshing) {
    const providers = await prisma.provider.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, balanceCheckedAt: true },
    });
    const due = providers.filter((p) => {
      const adapter = getAdapter(p.slug);
      if (!adapter?.fetchBalance || !adapter.isConfigured()) return false;
      return !p.balanceCheckedAt || Date.now() - p.balanceCheckedAt.getTime() > BALANCE_TTL_MS;
    });
    if (!due.length) return;
    refreshing = Promise.allSettled(
      due.map((p) =>
        getBalance(p.id).catch((err: unknown) => {
          logger.warn({ provider: p.slug, err: (err as Error).message }, 'Overview balance check failed');
        }),
      ),
    ).finally(() => {
      refreshing = null;
    });
  }
  await Promise.race([refreshing, new Promise((r) => setTimeout(r, BALANCE_WAIT_MS).unref())]);
}

export async function providers() {
  await refreshBalances().catch(() => undefined);
  const rows = await prisma.provider.findMany({
    where: { slug: { in: supportedProviderSlugs } },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      slug: true,
      name: true,
      isActive: true,
      balance: true,
      balanceCurrency: true,
      balanceCheckedAt: true,
      lowBalanceAlert: true,
      syncStatus: true,
      lastSyncedAt: true,
      lastSyncError: true,
    },
  });
  return rows.map(({ slug, balance, lowBalanceAlert, ...p }) => {
    const value = balance === null ? null : Number(balance);
    const alert = lowBalanceAlert === null ? null : Number(lowBalanceAlert);
    return {
      ...p,
      configured: getAdapter(slug)?.isConfigured() ?? false,
      balance: value,
      lowBalanceAlert: alert,
      low: p.isActive && value !== null && (value <= 0 || (alert !== null && value < alert)),
    };
  });
}

// ── Needs attention ─────────────────────────────────────────────────────

type Attention = {
  key: string;
  level: 'warning' | 'error';
  count?: number;
  /** Words to fill in the message: a provider's name, a balance… */
  values?: Record<string, string | number>;
  /** Dashboard path (after the dashboard root) to fix it from */
  href: string;
};

async function attention(
  provs: Awaited<ReturnType<typeof providers>>,
  watch: Awaited<ReturnType<typeof priceWatch>>,
): Promise<Attention[]> {
  const now = Date.now();
  const [settings, failed, stuck, waiting, paymentIssues, errors] = await Promise.all([
    getSettings(),
    prisma.order.count({ where: { isTest: false, status: 'FAILED' } }),
    prisma.order.count({
      where: { isTest: false, status: 'PROCESSING', updatedAt: { lt: new Date(now - STUCK_AFTER_MS) } },
    }),
    prisma.order.count({
      where: { isTest: false, status: 'PAID', paidAt: { lt: new Date(now - WAITING_AFTER_MS) } },
    }),
    prisma.activityLog.count({
      where: {
        area: 'PAYMENT',
        level: { in: ['WARNING', 'ERROR'] },
        createdAt: { gt: new Date(now - 7 * DAY_MS) },
      },
    }),
    prisma.activityLog.count({ where: { level: 'ERROR', createdAt: { gt: new Date(now - DAY_MS) } } }),
  ]);

  const out: Attention[] = [];
  if (settings.testMode) out.push({ key: 'test_mode', level: 'warning', href: '/settings' });
  if (!settings.ordersEnabled) out.push({ key: 'orders_off', level: 'warning', href: '/settings' });
  if (settings.maintenanceMode) out.push({ key: 'maintenance', level: 'warning', href: '/settings' });
  if (failed)
    out.push({ key: 'failed_orders', level: 'error', count: failed, href: '/orders?status=FAILED' });
  if (stuck)
    out.push({ key: 'stuck_orders', level: 'error', count: stuck, href: '/orders?status=PROCESSING' });
  if (waiting)
    out.push({ key: 'paid_waiting', level: 'warning', count: waiting, href: '/orders?status=PAID' });
  if (paymentIssues) {
    out.push({
      key: 'payment_issues',
      level: 'warning',
      count: paymentIssues,
      href: '/activity?area=PAYMENT',
    });
  }
  for (const p of provs) {
    if (p.low) {
      out.push({
        key: 'low_balance',
        level: (p.balance ?? 0) <= 0 ? 'error' : 'warning',
        values: { name: p.name, balance: p.balance ?? 0, currency: p.balanceCurrency ?? '' },
        href: `/providers/${p.id}`,
      });
    }
    if (p.isActive && p.syncStatus === 'FAILED') {
      out.push({
        key: 'sync_failed',
        level: 'warning',
        values: { name: p.name },
        href: `/providers/${p.id}`,
      });
    }
  }
  if (watch.atLoss.total) {
    out.push({ key: 'prices_at_loss', level: 'error', count: watch.atLoss.total, href: '#price-watch' });
  }
  if (watch.noStock.total) {
    out.push({
      key: 'packages_no_stock',
      level: 'warning',
      count: watch.noStock.total,
      href: '#price-watch',
    });
  }
  if (errors)
    out.push({ key: 'recent_errors', level: 'error', count: errors, href: '/activity?level=ERROR' });
  // Errors first
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1));
}

// ── The page ────────────────────────────────────────────────────────────

export async function get() {
  const rates = await getRates().catch(() => null);
  const [today, week, month, provs, watch, unpaid, recent] = await Promise.all([
    periodStats(storeMidnight(0), rates),
    periodStats(storeMidnight(6), rates),
    periodStats(storeMidnight(29), rates),
    providers(),
    priceWatch(rates),
    prisma.order.count({ where: { isTest: false, status: 'PENDING_PAYMENT' } }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true,
        createdAt: true,
        area: true,
        level: true,
        message: true,
        actorName: true,
        actorId: true,
        targetType: true,
        targetId: true,
      },
    }),
  ]);

  return {
    stats: { today, week, month, unpaid },
    attention: await attention(provs, watch),
    providers: provs,
    priceWatch: watch,
    recent,
  };
}
