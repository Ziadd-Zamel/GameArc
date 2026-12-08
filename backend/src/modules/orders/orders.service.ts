import { type Order, Prisma } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import { type ExchangeRates, getRates } from '../exchange-rates/exchange-rates.service';
import { getSettings } from '../settings/settings.service';
import { uploadUrl } from '../uploads/uploads.service';
import { adapterFields, sellOffers } from './orders.offers';
import type {
  CheckoutFields,
  ListOrdersQuery,
  MarkPaidBody,
  MyOrdersQuery,
  PlaceOrderBody,
  VerifyPlayerBody,
} from './orders.schema';
import { wakeFulfillment } from './orders.fulfillment';

/** A customer may leave at most this many orders unpaid at once */
const MAX_UNPAID = 5;
const FIELD_KINDS = ['PLAYER_ID', 'SERVER_ID', 'USERNAME', 'EMAIL', 'PHONE'] as const;

// ── Views ───────────────────────────────────────────────────────────────

const decimal = (v: Prisma.Decimal | null) => (v === null ? null : v.toString());

/** Only the checkout field kinds (checkoutData also keeps where a picked server came from) */
function fieldsOf(data: Prisma.JsonValue): CheckoutFields {
  const out: Record<string, string> = {};
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    for (const kind of FIELD_KINDS) {
      const v = (data as Record<string, unknown>)[kind];
      if (typeof v === 'string') out[kind] = v;
    }
  }
  return out;
}

/** What the customer sees: no providers, costs or internal errors */
function customerView(o: Order) {
  return {
    id: o.id,
    number: o.number,
    status: o.status,
    kind: o.kind,
    productId: o.productId,
    productNameEn: o.productNameEn,
    productNameAr: o.productNameAr,
    packageNameEn: o.packageNameEn,
    packageNameAr: o.packageNameAr,
    regionCode: o.regionCode,
    quantity: o.quantity,
    unitPrice: o.unitPrice.toString(),
    totalPrice: o.totalPrice.toString(),
    currency: o.currency,
    fields: fieldsOf(o.checkoutData),
    playerName: o.playerName,
    /** Shown once delivered (a partly delivered order that failed keeps the codes it got) */
    codes:
      o.status === 'COMPLETED' || o.status === 'FAILED' || o.status === 'REFUNDED' ? o.deliveredCodes : [],
    isTest: o.isTest,
    createdAt: o.createdAt,
    paidAt: o.paidAt,
    completedAt: o.completedAt,
  };
}

const adminInclude = {
  user: { select: { id: true, email: true, name: true, phone: true } },
  product: { select: { imagePath: true, cardImagePath: true, slug: true } },
  zone: { select: { id: true, code: true, nameEn: true, nameAr: true } },
  attempts: {
    orderBy: { createdAt: 'asc' },
    include: { provider: { select: { id: true, name: true, slug: true } } },
  },
} satisfies Prisma.OrderInclude;
type AdminOrder = Prisma.OrderGetPayload<{ include: typeof adminInclude }>;

function adminView(o: AdminOrder, rates: ExchangeRates | null) {
  // What the providers charged, in the order's currency, and what is left of the sale
  const rate = o.currency === 'USD' ? 1 : (rates?.rates[o.currency] ?? null);
  const cost = o.costUsd !== null && rate !== null ? Math.round(Number(o.costUsd) * rate * 100) / 100 : null;
  const total = Number(o.totalPrice);
  const profit = cost !== null ? Math.round((total - cost) * 100) / 100 : null;
  return {
    ...customerView(o),
    productImageUrl: uploadUrl(o.product?.cardImagePath ?? o.product?.imagePath ?? null),
    cost,
    profit,
    marginPct: profit !== null && total > 0 ? Math.round((profit / total) * 1000) / 10 : null,
    codes: o.deliveredCodes,
    user: o.user,
    zone: o.zone,
    packageId: o.packageId,
    paymentMethod: o.paymentMethod,
    paymentRef: o.paymentRef,
    costUsd: decimal(o.costUsd),
    failureReason: o.failureReason,
    adminNote: o.adminNote,
    retriedAt: o.retriedAt,
    updatedAt: o.updatedAt,
    attempts: o.attempts.map((a) => ({
      id: a.id,
      provider: a.provider,
      providerSku: a.providerSku,
      itemName: a.itemName,
      transactionId: a.transactionId,
      providerOrderId: a.providerOrderId,
      status: a.status,
      price: decimal(a.price),
      currency: a.currency,
      error: a.error,
      checkedAt: a.checkedAt,
      createdAt: a.createdAt,
    })),
  };
}

// ── Customer ────────────────────────────────────────────────────────────

async function packageForSale(packageId: string, zoneId: string) {
  const pack = await prisma.productPackage.findUnique({
    where: { id: packageId },
    select: {
      id: true,
      nameEn: true,
      nameAr: true,
      isActive: true,
      prices: { where: { zoneId }, select: { price: true } },
      productRegion: {
        select: {
          isActive: true,
          region: { select: { code: true } },
          product: {
            select: {
              id: true,
              kind: true,
              nameEn: true,
              nameAr: true,
              isActive: true,
              checkoutFields: { select: { kind: true, required: true } },
            },
          },
        },
      },
    },
  });
  const product = pack?.productRegion.product;
  if (!pack || !product || !pack.isActive || !pack.productRegion.isActive || !product.isActive) {
    throw ApiError.notFound('This package is not available');
  }
  return { pack, product, region: pack.productRegion.region };
}

/** Keeps only the fields the product asks for, and checks the required ones are there */
function checkFields(
  wanted: { kind: string; required: boolean }[],
  fields: CheckoutFields,
): Record<string, string> {
  const out: Record<string, string> = {};
  const missing: string[] = [];
  for (const { kind, required } of wanted) {
    const value = fields[kind as keyof CheckoutFields];
    if (value) out[kind] = value;
    else if (required) missing.push(kind);
  }
  if (missing.length > 0) throw ApiError.badRequest('Fill in the required fields', { missing });
  return out;
}

async function storeOpen() {
  const settings = await getSettings();
  if (settings.maintenanceMode) throw new ApiError(503, 'The store is under maintenance, try again later');
  if (!settings.ordersEnabled) throw new ApiError(503, 'Orders are paused for now, try again later');
  return settings;
}

/**
 * Places an order waiting for payment. Payment happens outside (Takeedh): markPaid() is its hook.
 * In test mode the order is paid at once and delivered by test / mock provider orders.
 */
export async function place(userId: string, body: PlaceOrderBody, zoneId?: string) {
  const settings = await storeOpen();
  if (body.quantity > settings.maxOrderQuantity) {
    throw ApiError.badRequest(`At most ${settings.maxOrderQuantity} per order`);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isActive: true, zone: { select: { id: true, isActive: true, currencyCode: true } } },
  });
  if (!user?.isActive) throw ApiError.forbidden();
  // Staff ordering from the dashboard pick the country to buy in
  if (zoneId) {
    user.zone = await prisma.zone.findUnique({
      where: { id: zoneId },
      select: { id: true, isActive: true, currencyCode: true },
    });
  }
  if (!user.zone?.isActive) throw ApiError.badRequest('Choose your country first');

  const { pack, product, region } = await packageForSale(body.packageId, user.zone.id);
  const unitPrice = pack.prices[0]?.price;
  if (!unitPrice) throw ApiError.badRequest('This package is not sold in your country');

  const checkoutData: Record<string, string> = checkFields(product.checkoutFields, body.fields);
  const offers = await sellOffers(pack.id);
  if (offers.length === 0) throw ApiError.conflict('Out of stock right now');
  if (body.serverListId) {
    // The server was picked from this provider's list: its values only mean something there
    const source = offers.find((o) => o.id === body.serverListId);
    if (!source) throw ApiError.badRequest('That server list is out of date, pick the server again');
    checkoutData.serverProviderId = source.provider.id;
  }

  const unpaid = await prisma.order.count({ where: { userId, status: 'PENDING_PAYMENT' } });
  if (unpaid >= MAX_UNPAID) throw ApiError.conflict('Pay or cancel your unpaid orders first');

  const order = await prisma.order.create({
    data: {
      userId,
      productId: product.id,
      packageId: pack.id,
      zoneId: user.zone.id,
      kind: product.kind,
      productNameEn: product.nameEn,
      productNameAr: product.nameAr,
      packageNameEn: pack.nameEn,
      packageNameAr: pack.nameAr,
      regionCode: region.code,
      quantity: body.quantity,
      unitPrice,
      totalPrice: unitPrice.mul(body.quantity),
      currency: user.zone.currencyCode,
      checkoutData,
      isTest: settings.testMode,
    },
  });
  logger.info({ orderId: order.id, number: order.number, isTest: order.isTest }, 'Order placed');

  if (settings.testMode) return markPaid(order.id, { paymentMethod: 'TEST' }).then(customerView);
  return customerView(order);
}

export async function listMine(userId: string, query: MyOrdersQuery) {
  const where: Prisma.OrderWhereInput = { userId, ...(query.status && { status: query.status }) };
  const [rows, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: 'desc' }, ...toSkipTake(query) }),
    prisma.order.count({ where }),
  ]);
  return paginated(rows.map(customerView), total, query);
}

export async function getMine(userId: string, id: string) {
  const order = await prisma.order.findFirst({ where: { id, userId } });
  if (!order) throw ApiError.notFound('Order not found');
  return customerView(order);
}

/** The customer gives up on an order they haven't paid */
export async function cancelMine(userId: string, id: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, userId, status: 'PENDING_PAYMENT' },
    data: { status: 'CANCELED' },
  });
  if (count === 0) throw ApiError.conflict('Only unpaid orders can be canceled');
  return getMine(userId, id);
}

/**
 * Checks the player ID with the providers before buying, cheapest first, until one can tell.
 * `valid: null` means no provider can check this game: the order still goes through.
 */
export async function verifyPlayer(body: VerifyPlayerBody) {
  const settings = await getSettings();
  const offers = (await sellOffers(body.packageId)).filter(
    (o) => o.kind === 'TOPUP' && o.adapter.verifyPlayer,
  );
  const fields = adapterFields(body.fields);
  let message: string | null = null;

  for (const offer of offers) {
    // GalaxyLink can't do test orders, so its checks would describe a provider that won't deliver
    if (settings.testMode && offer.provider.slug === 'galaxylink') continue;
    try {
      const check = await offer.adapter.verifyPlayer!(offer.config, {
        kind: 'topup',
        sku: offer.sku,
        fields,
        testMode: settings.testMode,
      });
      if (check.valid === true) return { valid: true, playerName: check.playerName, message: null };
      if (check.valid === false) {
        // GamesDrop's INVALID can also mean its check is down: ask the next one before saying no
        message = check.message ?? message;
        if (offer.provider.slug !== 'gamesdrop') return { valid: false, playerName: null, message };
      }
    } catch (err) {
      logger.warn({ provider: offer.provider.slug, err: (err as Error).message }, 'Player check failed');
    }
  }
  return { valid: message ? false : null, playerName: null, message };
}

const SERVERS_CACHE_MS = 10 * 60 * 1000;
const serversCache = new Map<string, { at: number; servers: { label: string; value: string }[] }>();

/**
 * The servers to pick from, from the provider the order will most likely go to. Send its `listId`
 * with the order, so the order stays with a provider that knows those server values.
 */
export async function servers(packageId: string) {
  const offers = (await sellOffers(packageId)).filter((o) => o.kind === 'TOPUP' && o.adapter.fetchServers);
  for (const offer of offers) {
    const cached = serversCache.get(offer.id);
    if (cached && Date.now() - cached.at < SERVERS_CACHE_MS)
      return { listId: offer.id, servers: cached.servers };
    try {
      const list = await offer.adapter.fetchServers!(offer.config, { sku: offer.sku });
      if (list.length === 0) continue;
      serversCache.set(offer.id, { at: Date.now(), servers: list });
      return { listId: offer.id, servers: list };
    } catch (err) {
      logger.warn({ provider: offer.provider.slug, err: (err as Error).message }, 'Server list failed');
    }
  }
  return { listId: null, servers: [] };
}

// ── Payment hook ────────────────────────────────────────────────────────

/**
 * The order is paid: hand it to fulfilment. Called by an admin today and by the Takeedh payment
 * callback later. Paying twice does nothing the second time.
 */
export async function markPaid(id: string, { paymentMethod, paymentRef }: MarkPaidBody) {
  const { count } = await prisma.order.updateMany({
    where: { id, status: 'PENDING_PAYMENT' },
    data: { status: 'PAID', paidAt: new Date(), paymentMethod, paymentRef: paymentRef ?? null },
  });
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw ApiError.notFound('Order not found');
  if (count === 0 && order.status !== 'PAID')
    throw ApiError.conflict('This order is not waiting for payment');
  if (count > 0) {
    logger.info({ orderId: id, paymentMethod }, 'Order paid');
    if ((await getSettings()).autoFulfill || order.isTest) wakeFulfillment();
  }
  return order;
}

// ── Admin ───────────────────────────────────────────────────────────────

export async function list(query: ListOrdersQuery) {
  const where: Prisma.OrderWhereInput = {
    ...(query.status && { status: query.status }),
    ...(query.userId && { userId: query.userId }),
    ...(query.isTest !== undefined && { isTest: query.isTest }),
  };
  if (query.search) {
    const number = /^#?(\d{1,9})$/.exec(query.search)?.[1];
    where.OR = [
      ...(number ? [{ number: Number(number) }] : []),
      { user: { email: { contains: query.search, mode: 'insensitive' } } },
      { user: { name: { contains: query.search, mode: 'insensitive' } } },
      { productNameEn: { contains: query.search, mode: 'insensitive' } },
      { productNameAr: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  const [rows, total, counts] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, email: true, name: true } } },
      ...toSkipTake(query),
    }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);
  const data = rows.map((o) => ({
    ...customerView(o),
    codes: undefined,
    user: o.user,
    costUsd: decimal(o.costUsd),
    failureReason: o.failureReason,
  }));
  return {
    ...paginated(data, total, query),
    counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
  };
}

export async function getById(id: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: adminInclude });
  if (!order) throw ApiError.notFound('Order not found');
  return adminView(order, await getRates().catch(() => null));
}

export async function adminMarkPaid(id: string, body: MarkPaidBody) {
  await markPaid(id, body);
  return getById(id);
}

/** A failed order goes back to fulfilment; providers that failed before may be tried again */
export async function retry(id: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, status: 'FAILED' },
    data: { status: 'PAID', failureReason: null, retriedAt: new Date() },
  });
  if (count === 0) throw ApiError.conflict('Only failed orders can be retried');
  wakeFulfillment();
  return getById(id);
}

/** Checks the provider orders still running now instead of at the next round */
export async function refresh(id: string) {
  await prisma.orderAttempt.updateMany({
    where: { orderId: id, status: { in: ['PROCESSING', 'UNKNOWN'] } },
    data: { checkedAt: null },
  });
  wakeFulfillment();
  return getById(id);
}

/** Nothing was bought for it yet (unpaid, or paid and not started, or failed) */
export async function cancel(id: string, reason?: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, status: { in: ['PENDING_PAYMENT', 'PAID', 'FAILED'] } },
    data: { status: 'CANCELED', ...(reason && { failureReason: reason }) },
  });
  if (count === 0) throw ApiError.conflict('This order can no longer be canceled');
  return getById(id);
}

/** Records that the customer got their money back (the refund itself is done in the payment provider) */
export async function refund(id: string, reason?: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, paidAt: { not: null }, status: { in: ['FAILED', 'CANCELED', 'COMPLETED'] } },
    data: { status: 'REFUNDED', ...(reason && { adminNote: reason }) },
  });
  if (count === 0)
    throw ApiError.conflict('Only paid orders that failed, were canceled or completed can be refunded');
  return getById(id);
}

export async function setNote(id: string, note: string) {
  await prisma.order.update({ where: { id }, data: { adminNote: note || null } }).catch(() => {
    throw ApiError.notFound('Order not found');
  });
  return getById(id);
}

/**
 * Support checked at the provider that a provider order never went through (it stayed unknown):
 * the next provider may be tried.
 */
export async function markAttemptFailed(id: string, attemptId: string) {
  const { count } = await prisma.orderAttempt.updateMany({
    where: { id: attemptId, orderId: id, status: { in: ['PROCESSING', 'UNKNOWN'] } },
    data: { status: 'FAILED', error: 'Marked as failed by support' },
  });
  if (count === 0) throw ApiError.conflict('Only running or unknown provider orders can be marked failed');
  wakeFulfillment();
  return getById(id);
}

/** Auto fulfil is off: send a paid order to the providers now */
export async function fulfillNow(id: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, status: 'PAID' },
    data: { status: 'PROCESSING' },
  });
  if (count === 0) throw ApiError.conflict('Only paid orders waiting to be sent can be fulfilled');
  wakeFulfillment();
  return getById(id);
}
