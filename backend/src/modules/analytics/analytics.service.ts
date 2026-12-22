import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { uploadUrl } from '../uploads/uploads.service';
import type { ProductsStatsQuery, RangeQuery, SessionsQuery } from './analytics.schema';

/*
 * Reports on the anonymous visitor events (events.service). Days are Cairo days; "from" and "to" are inclusive.
 * Every query is one tagged SQL statement over the range (indexed on createdAt), never a query per row.
 */

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 366;

function cairoToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
}

/** The range as Cairo dates, default the last 30 days, never longer than a year */
function range(q: RangeQuery) {
  const to = q.to && DAY.test(q.to) ? q.to : cairoToday();
  const toDate = new Date(`${to}T00:00:00Z`);
  const from = q.from ?? new Date(toDate.getTime() - 29 * 86_400_000).toISOString().slice(0, 10);
  const days = (toDate.getTime() - new Date(`${from}T00:00:00Z`).getTime()) / 86_400_000 + 1;
  if (days < 1) throw ApiError.badRequest('"from" must be on or before "to"');
  if (days > MAX_DAYS) throw ApiError.badRequest('Choose a range of a year or less');
  const next = new Date(toDate.getTime() + 86_400_000).toISOString().slice(0, 10);
  return { from, to, next };
}

/** createdAt is stored in UTC: Cairo midnight of each bound, converted to UTC */
function within(r: ReturnType<typeof range>, column = Prisma.sql`e."createdAt"`) {
  return Prisma.sql`${column} >= ((${r.from}::date)::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC'
    AND ${column} < ((${r.next}::date)::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC'`;
}
const cairoDay = Prisma.sql`((e."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Africa/Cairo')::date`;

type Db = Prisma.TransactionClient;
/**
 * A report on one database connection, its queries one after another, and stopped after 10 seconds: however heavy,
 * it can never take the connections or the time that orders need
 */
function report<T>(run: (db: Db) => Promise<T>) {
  return prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SET LOCAL statement_timeout = 10000`;
      return run(db);
    },
    { timeout: 40_000, maxWait: 5_000 },
  );
}

const n = (v: bigint | number | Prisma.Decimal | null | undefined) => (v == null ? 0 : Number(v));
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

type DailyRow = {
  day: Date;
  visitors: bigint;
  page_views: bigint;
  product_views: bigint;
  checkouts: bigint;
  purchases: bigint;
  revenue: Prisma.Decimal | null;
};

/** Every day of the range, days without visits as zeros (charts need them) */
function fillDays(r: ReturnType<typeof range>, rows: DailyRow[]) {
  const byDay = new Map(rows.map((d) => [d.day.toISOString().slice(0, 10), d]));
  const out = [];
  for (
    let t = new Date(`${r.from}T00:00:00Z`).getTime();
    t < new Date(`${r.next}T00:00:00Z`).getTime();
    t += 86_400_000
  ) {
    const date = new Date(t).toISOString().slice(0, 10);
    const d = byDay.get(date);
    out.push({
      date,
      visitors: n(d?.visitors),
      pageViews: n(d?.page_views),
      productViews: n(d?.product_views),
      checkouts: n(d?.checkouts),
      purchases: n(d?.purchases),
      revenue: n(d?.revenue),
    });
  }
  return out;
}

function dailyQuery(db: Db, where: Prisma.Sql) {
  return db.$queryRaw<DailyRow[]>`
    SELECT ${cairoDay} AS day,
      COUNT(DISTINCT e."visitorId") AS visitors,
      COUNT(*) FILTER (WHERE e.type = 'PAGE_VIEW') AS page_views,
      COUNT(*) FILTER (WHERE e.type = 'VIEW_ITEM') AS product_views,
      COUNT(DISTINCT e."sessionId") FILTER (WHERE e.type = 'BEGIN_CHECKOUT') AS checkouts,
      COUNT(DISTINCT e."orderId") FILTER (WHERE e.type = 'PURCHASE') AS purchases,
      SUM(e.value) FILTER (WHERE e.type = 'PURCHASE') AS revenue
    FROM visitor_events e WHERE ${where}
    GROUP BY 1 ORDER BY 1`;
}

type SourceRow = { source: string; visitors: bigint; purchases: bigint; revenue: Prisma.Decimal | null };

/** Each visit counts for the first source it came from ("direct" when none) */
function sourcesQuery(db: Db, where: Prisma.Sql) {
  // The visits that match, each counted for the first source of the whole visit (the landing page
  // carries it). Sales only from the range (and product) asked for, so they add up to the totals
  return db.$queryRaw<SourceRow[]>`
    WITH ids AS (
      SELECT e."sessionId" FROM visitor_events e WHERE ${where} GROUP BY 1
    ), s AS (
      SELECT e."sessionId", MIN(e."visitorId") AS visitor,
        (ARRAY_AGG(e.source ORDER BY e."createdAt", e.id) FILTER (WHERE e.source IS NOT NULL))[1] AS source,
        COUNT(DISTINCT e."orderId") FILTER (WHERE e.type = 'PURCHASE' AND ${where}) AS purchases,
        SUM(e.value) FILTER (WHERE e.type = 'PURCHASE' AND ${where}) AS revenue
      FROM visitor_events e JOIN ids USING ("sessionId") GROUP BY e."sessionId"
    )
    SELECT COALESCE(source, 'direct') AS source, COUNT(DISTINCT visitor) AS visitors,
      SUM(purchases) AS purchases, SUM(revenue) AS revenue
    FROM s GROUP BY 1 ORDER BY visitors DESC LIMIT 20`;
}
const sourceView = (rows: SourceRow[]) =>
  rows.map((s) => ({
    source: s.source,
    visitors: n(s.visitors),
    purchases: n(s.purchases),
    revenue: n(s.revenue),
  }));

export async function overview(q: RangeQuery) {
  const r = range(q);
  const where = within(r);
  const [[t], daily, sources, devices, pages] = await report((db) =>
    Promise.all([
      db.$queryRaw<
        {
          visitors: bigint;
          sessions: bigint;
          page_views: bigint;
          product_views: bigint;
          checkouts: bigint;
          purchases: bigint;
          buying_sessions: bigint;
          revenue: Prisma.Decimal | null;
          viewers: bigint;
          selectors: bigint;
          starters: bigint;
          buyers: bigint;
        }[]
      >`
      SELECT COUNT(DISTINCT e."visitorId") AS visitors, COUNT(DISTINCT e."sessionId") AS sessions,
        COUNT(*) FILTER (WHERE e.type = 'PAGE_VIEW') AS page_views,
        COUNT(*) FILTER (WHERE e.type = 'VIEW_ITEM') AS product_views,
        COUNT(DISTINCT e."sessionId") FILTER (WHERE e.type = 'BEGIN_CHECKOUT') AS checkouts,
        COUNT(DISTINCT e."orderId") FILTER (WHERE e.type = 'PURCHASE') AS purchases,
        COUNT(DISTINCT e."sessionId") FILTER (WHERE e.type = 'PURCHASE') AS buying_sessions,
        SUM(e.value) FILTER (WHERE e.type = 'PURCHASE') AS revenue,
        COUNT(DISTINCT e."visitorId") FILTER (WHERE e.type = 'VIEW_ITEM') AS viewers,
        COUNT(DISTINCT e."visitorId") FILTER (WHERE e.type = 'SELECT_PACKAGE') AS selectors,
        COUNT(DISTINCT e."visitorId") FILTER (WHERE e.type = 'BEGIN_CHECKOUT') AS starters,
        COUNT(DISTINCT e."visitorId") FILTER (WHERE e.type = 'PURCHASE') AS buyers
      FROM visitor_events e WHERE ${where}`,
      dailyQuery(db, where),
      sourcesQuery(db, where),
      db.$queryRaw<{ device: string; visitors: bigint }[]>`
      SELECT COALESCE(e.device, 'unknown') AS device, COUNT(DISTINCT e."visitorId") AS visitors
      FROM visitor_events e WHERE ${where} AND e.type <> 'PURCHASE' GROUP BY 1 ORDER BY 2 DESC`,
      db.$queryRaw<{ path: string; views: bigint; visitors: bigint }[]>`
      SELECT e.path, COUNT(*) AS views, COUNT(DISTINCT e."visitorId") AS visitors
      FROM visitor_events e WHERE ${where} AND e.type = 'PAGE_VIEW'
      GROUP BY 1 ORDER BY 2 DESC LIMIT 15`,
    ]),
  );
  const sessions = n(t?.sessions);
  return {
    range: { from: r.from, to: r.to },
    totals: {
      visitors: n(t?.visitors),
      sessions,
      pageViews: n(t?.page_views),
      productViews: n(t?.product_views),
      checkouts: n(t?.checkouts),
      purchases: n(t?.purchases),
      revenue: n(t?.revenue),
      conversionRate: pct(n(t?.buying_sessions), sessions),
    },
    daily: fillDays(r, daily),
    sources: sourceView(sources),
    devices: devices.map((d) => ({ device: d.device, visitors: n(d.visitors) })),
    topPages: pages.map((p) => ({ path: p.path, views: n(p.views), visitors: n(p.visitors) })),
    funnel: {
      visitors: n(t?.visitors),
      productViewers: n(t?.viewers),
      packageSelectors: n(t?.selectors),
      checkoutStarters: n(t?.starters),
      buyers: n(t?.buyers),
    },
  };
}

type ProductRow = {
  product_id: string;
  views: bigint;
  visitors: bigint;
  selects: bigint;
  checkouts: bigint;
  purchases: bigint;
  revenue: Prisma.Decimal | null;
};

function productStatsQuery(db: Db, where: Prisma.Sql) {
  return db.$queryRaw<ProductRow[]>`
    SELECT e."productId" AS product_id,
      COUNT(*) FILTER (WHERE e.type = 'VIEW_ITEM') AS views,
      COUNT(DISTINCT e."visitorId") FILTER (WHERE e.type <> 'PURCHASE') AS visitors,
      COUNT(*) FILTER (WHERE e.type = 'SELECT_PACKAGE') AS selects,
      COUNT(DISTINCT e."sessionId") FILTER (WHERE e.type = 'BEGIN_CHECKOUT') AS checkouts,
      COUNT(DISTINCT e."orderId") FILTER (WHERE e.type = 'PURCHASE') AS purchases,
      SUM(e.value) FILTER (WHERE e.type = 'PURCHASE') AS revenue
    FROM visitor_events e WHERE ${where} AND e."productId" IS NOT NULL
    GROUP BY 1`;
}

function statView(s: ProductRow | undefined) {
  const visitors = n(s?.visitors);
  const purchases = n(s?.purchases);
  return {
    views: n(s?.views),
    visitors,
    selects: n(s?.selects),
    checkouts: n(s?.checkouts),
    purchases,
    revenue: n(s?.revenue),
    conversionRate: pct(purchases, visitors),
  };
}

const productSelect = {
  id: true,
  slug: true,
  nameEn: true,
  nameAr: true,
  kind: true,
  imagePath: true,
  cardImagePath: true,
} as const;
type ProductInfo = Prisma.ProductGetPayload<{ select: typeof productSelect }>;
const productInfo = (p: ProductInfo) => ({
  id: p.id,
  slug: p.slug,
  nameEn: p.nameEn,
  nameAr: p.nameAr,
  kind: p.kind,
  imageUrl: uploadUrl(p.kind === 'TOPUP' ? p.imagePath : (p.cardImagePath ?? p.imagePath)),
});

/** Every product on sale, plus any other product that had visits in the range */
export async function products(q: ProductsStatsQuery) {
  const r = range(q);
  const stats = await report((db) => productStatsQuery(db, within(r)));
  const byId = new Map(stats.map((s) => [s.product_id, s]));
  const search = q.q
    ? { OR: [{ nameEn: { contains: q.q, mode: 'insensitive' as const } }, { nameAr: { contains: q.q } }] }
    : {};
  const list = await prisma.product.findMany({
    where: { ...search, OR: [{ isActive: true }, { id: { in: [...byId.keys()] } }] },
    select: productSelect,
  });
  const items = list.map((p) => ({ productId: p.id, ...productInfo(p), ...statView(byId.get(p.id)) }));
  const key = {
    views: 'views',
    purchases: 'purchases',
    revenue: 'revenue',
    conversion: 'conversionRate',
  } as const;
  const k = key[q.sort];
  items.sort((a, b) => b[k] - a[k] || b.visitors - a.visitors || a.nameEn.localeCompare(b.nameEn));
  return { range: { from: r.from, to: r.to }, items };
}

export async function product(id: string, q: RangeQuery) {
  const r = range(q);
  const p = await prisma.product.findUnique({ where: { id }, select: productSelect });
  if (!p) throw ApiError.notFound('Product not found');
  const where = Prisma.sql`${within(r)} AND e."productId" = ${id}`;
  const [stats, daily, packages, sources] = await report((db) =>
    Promise.all([
      productStatsQuery(db, where),
      dailyQuery(db, where),
      db.$queryRaw<
        {
          package_id: string;
          name_en: string;
          name_ar: string;
          selects: bigint;
          checkouts: bigint;
          purchases: bigint;
          revenue: Prisma.Decimal | null;
        }[]
      >`
      SELECT e."packageId" AS package_id, k."nameEn" AS name_en, k."nameAr" AS name_ar,
        COUNT(*) FILTER (WHERE e.type = 'SELECT_PACKAGE') AS selects,
        COUNT(DISTINCT e."sessionId") FILTER (WHERE e.type = 'BEGIN_CHECKOUT') AS checkouts,
        COUNT(DISTINCT e."orderId") FILTER (WHERE e.type = 'PURCHASE') AS purchases,
        SUM(e.value) FILTER (WHERE e.type = 'PURCHASE') AS revenue
      FROM visitor_events e JOIN product_packages k ON k.id = e."packageId"
      WHERE ${where}
      GROUP BY 1, 2, 3 ORDER BY selects DESC, purchases DESC LIMIT 100`,
      sourcesQuery(db, where),
    ]),
  );
  return {
    range: { from: r.from, to: r.to },
    product: productInfo(p),
    totals: statView(stats[0]),
    daily: fillDays(r, daily),
    packages: packages.map((k) => ({
      packageId: k.package_id,
      nameEn: k.name_en,
      nameAr: k.name_ar,
      selects: n(k.selects),
      checkouts: n(k.checkouts),
      purchases: n(k.purchases),
      revenue: n(k.revenue),
    })),
    sources: sourceView(sources),
  };
}

type SessionAgg = {
  session_id: string;
  visitor_id: string;
  started_at: Date;
  ended_at: Date;
  events: bigint;
  pages: bigint;
  device: string | null;
  source: string | null;
  landing: string;
  product_ids: string[] | null;
  checkout: boolean;
  purchased: boolean;
  revenue: Prisma.Decimal | null;
  returning: boolean;
};

/** One row per visit: the visits that started in the range, newest first */
function sessionsCte(r: ReturnType<typeof range>, sessionId?: string) {
  const filter = sessionId ? Prisma.sql`e."sessionId" = ${sessionId}` : within(r);
  return Prisma.sql`
    WITH ids AS (
      SELECT e."sessionId" FROM visitor_events e WHERE ${filter} GROUP BY 1
    ), s AS (
      SELECT e."sessionId" AS session_id, MIN(e."visitorId") AS visitor_id,
        MIN(e."createdAt") AS started_at, MAX(e."createdAt") AS ended_at,
        COUNT(*) AS events, COUNT(*) FILTER (WHERE e.type = 'PAGE_VIEW') AS pages,
        MAX(e.device) AS device,
        (ARRAY_AGG(e.source ORDER BY e."createdAt", e.id) FILTER (WHERE e.source IS NOT NULL))[1] AS source,
        (ARRAY_AGG(e.path ORDER BY e."createdAt", e.id))[1] AS landing,
        ARRAY_AGG(DISTINCT e."productId") FILTER (WHERE e."productId" IS NOT NULL) AS product_ids,
        BOOL_OR(e.type = 'BEGIN_CHECKOUT') AS checkout,
        BOOL_OR(e.type = 'PURCHASE') AS purchased,
        SUM(e.value) FILTER (WHERE e.type = 'PURCHASE') AS revenue,
        BOOL_OR(e.type = 'VIEW_ITEM') AS viewed
      FROM visitor_events e JOIN ids USING ("sessionId")
      GROUP BY e."sessionId"
    ), rows AS (
      SELECT s.*, EXISTS (
        SELECT 1 FROM visitor_events p WHERE p."visitorId" = s.visitor_id AND p."createdAt" < s.started_at
      ) AS returning
      FROM s
    )`;
}

async function sessionRows(rows: SessionAgg[]) {
  const ids = [...new Set(rows.flatMap((s) => s.product_ids ?? []))];
  const names = ids.length
    ? await prisma.product.findMany({
        where: { id: { in: ids } },
        select: { id: true, nameEn: true, nameAr: true },
      })
    : [];
  const byId = new Map(names.map((p) => [p.id, p]));
  return rows.map((s) => ({
    sessionId: s.session_id,
    visitorId: s.visitor_id,
    startedAt: s.started_at,
    endedAt: s.ended_at,
    durationSec: Math.round((s.ended_at.getTime() - s.started_at.getTime()) / 1000),
    events: n(s.events),
    pages: n(s.pages),
    device: s.device,
    source: s.source ?? 'direct',
    landingPath: s.landing,
    products: (s.product_ids ?? []).flatMap((id) => {
      const p = byId.get(id);
      return p ? [p] : [];
    }),
    checkout: s.checkout,
    purchased: s.purchased,
    revenue: n(s.revenue),
    returning: s.returning,
  }));
}

export async function sessions(q: SessionsQuery) {
  const r = range(q);
  const outcome = {
    all: Prisma.sql`TRUE`,
    checkout: Prisma.sql`checkout`,
    purchase: Prisma.sql`purchased`,
    // Left after one page without opening a product
    bounce: Prisma.sql`pages = 1 AND NOT viewed AND NOT purchased`,
  }[q.outcome];
  const product = q.productId ? Prisma.sql`${q.productId} = ANY(product_ids)` : Prisma.sql`TRUE`;
  // A visit that crossed midnight belongs to the day it started
  const started = within(r, Prisma.sql`started_at`);
  const cte = sessionsCte(r);
  const offset = (q.page - 1) * q.pageSize;
  const [rows, [count]] = await report((db) =>
    Promise.all([
      db.$queryRaw<SessionAgg[]>`${cte}
      SELECT * FROM rows WHERE ${outcome} AND ${product} AND ${started}
      ORDER BY started_at DESC LIMIT ${q.pageSize} OFFSET ${offset}`,
      db.$queryRaw<{ total: bigint }[]>`${cte}
      SELECT COUNT(*) AS total FROM rows WHERE ${outcome} AND ${product} AND ${started}`,
    ]),
  );
  return { items: await sessionRows(rows), total: n(count?.total), page: q.page, pageSize: q.pageSize };
}

export async function session(sessionId: string) {
  const [rows, events] = await Promise.all([
    prisma.$queryRaw<SessionAgg[]>`${sessionsCte(range({}), sessionId)} SELECT * FROM rows`,
    prisma.visitorEvent.findMany({
      where: { sessionId },
      // Events of one batch share a time: the id keeps their order
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: 500,
      select: {
        id: true,
        type: true,
        path: true,
        createdAt: true,
        value: true,
        product: { select: { id: true, slug: true, nameEn: true, nameAr: true } },
        package: { select: { id: true, nameEn: true, nameAr: true } },
        order: { select: { id: true, number: true } },
      },
    }),
  ]);
  const [row] = await sessionRows(rows);
  if (!row) throw ApiError.notFound('Visit not found');
  const visits = await prisma.$queryRaw<{ total: bigint }[]>`
    SELECT COUNT(DISTINCT "sessionId") AS total FROM visitor_events WHERE "visitorId" = ${row.visitorId}`;
  return {
    session: row,
    visitorSessions: n(visits[0]?.total),
    events: events.map((e) => ({
      id: String(e.id),
      type: e.type,
      path: e.path,
      at: e.createdAt,
      product: e.product ?? undefined,
      package: e.package ?? undefined,
      orderId: e.order?.id,
      orderNumber: e.order?.number,
      value: e.value == null ? undefined : Number(e.value),
    })),
  };
}
