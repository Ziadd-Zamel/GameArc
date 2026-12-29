import { isCustomer } from '../../config/roles';
import { logOrder } from './orders.activity';
import { ownOrdersWhere } from '../payments/payments.service';
import { lookSoon } from '../payments/just2pay.service';
import { orderPaymentsInclude, paymentView } from '../payments/payment-providers.service';
import {
  type OrderWithPayments,
  canPayWith,
  chosenProvider,
  latestCardPage,
  openPayment,
  payState,
} from '../payments/payment-choice';
import { type Order, Prisma, type Role } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import { type ExchangeRates, getRates } from '../exchange-rates/exchange-rates.service';
import { getSettings } from '../settings/settings.service';
import { uploadUrl } from '../uploads/uploads.service';
import {
  accountKeyOf,
  costsMoreThanPaid,
  eligibleOffers,
  forgetPasswords,
  hasPayableOffer,
  LOGIN_TOPUP,
  sealSecrets,
  sellOffers,
} from './orders.offers';
import { countriesIn, DEFAULT_STEAM_COUNTRY, STEAM_COUNTRIES } from '../providers/adapters/steam-countries';
import { couponCodeField } from './orders.schema';
import type {
  CheckoutFields,
  ListOrdersQuery,
  MarkPaidBody,
  MyOrdersQuery,
  PlaceOrderBody,
  QuoteBody,
  VerifyPlayerBody,
} from './orders.schema';
import { wakeFulfillment } from './orders.fulfillment';
import { checkableServers, checkerLists, checkPlayer, type PlayerCheck } from './orders.player-check';
import { openCode } from '../../lib/code-vault';
import { recordActivity } from '../../lib/activity';
import { assertDoubleFree, doubleTaken } from './orders.double';
import { type DiscountBasis, discountForOrder, priceWithDiscount } from '../discounts/discounts.pricing';
import { env } from '../../config/env';

/** A customer may leave at most this many orders unpaid at once */
const MAX_UNPAID = 5;
/** A purchase call (retries and waits included) is over by then */
const STILL_SENDING_MS = 15 * 60 * 1000;
const FIELD_KINDS = [
  'PLAYER_ID',
  'SERVER_ID',
  'USERNAME',
  'EMAIL',
  'PHONE',
  'STEAM_INVITE',
  'STEAM_COUNTRY',
  'PASSWORD',
] as const;
/** Shown in place of a password: views say one was given, never what it is */
const HIDDEN = '********';

// ── Views ───────────────────────────────────────────────────────────────

const decimal = (v: Prisma.Decimal | null) => (v === null ? null : v.toString());

/** Only the checkout field kinds (checkoutData also keeps where a picked server came from) */
function fieldsOf(data: Prisma.JsonValue): CheckoutFields {
  const out: Record<string, string> = {};
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    for (const kind of FIELD_KINDS) {
      const v = (data as Record<string, unknown>)[kind];
      if (typeof v === 'string') out[kind] = kind === 'PASSWORD' ? HIDDEN : v;
    }
  }
  return out;
}

/** The name of the server picked from a list, as the customer saw it (SERVER_ID holds the supplier's code) */
const SERVER_NAME = 'serverName';

/** The fields with that name in place of the code */
function shownFields(data: Prisma.JsonValue): CheckoutFields {
  const fields = fieldsOf(data);
  const name = (data as Record<string, unknown> | null)?.[SERVER_NAME];
  return typeof name === 'string' ? { ...fields, SERVER_ID: name } : fields;
}

/** What the customer sees: no providers, costs or internal errors */
export function customerView(o: OrderWithPayments) {
  return {
    id: o.id,
    number: o.number,
    status: o.status,
    /** ACCEPT_GIFT: accept it in Steam. NEW_INVITE: send a new invite link (POST /orders/me/{id}/steam-invite) */
    waitingFor: o.status === 'PROCESSING' ? o.waitingFor : null,
    kind: o.kind,
    /** The supplier signs in to the game account; still true after the password is wiped */
    loginTopup: (o.checkoutData as Record<string, unknown> | null)?.[LOGIN_TOPUP] === 'required',
    productId: o.productId,
    productNameEn: o.productNameEn,
    productNameAr: o.productNameAr,
    packageNameEn: o.packageNameEn,
    packageNameAr: o.packageNameAr,
    regionCode: o.regionCode,
    quantity: o.quantity,
    /** 2 = a double: the account is topped up twice for this price */
    deliverTimes: o.deliverTimes,
    unitPrice: o.unitPrice.toString(),
    discountAmount: o.discountAmount.toString(),
    discountKind: o.discountKind,
    couponCode: o.couponCode,
    totalPrice: o.totalPrice.toString(),
    currency: o.currency,
    fields: shownFields(o.checkoutData),
    playerName: o.playerName,
    /** Shown once delivered (a partly delivered order that failed keeps the codes it got) */
    codes:
      o.status === 'COMPLETED' || o.status === 'FAILED' || o.status === 'REFUNDED'
        ? o.deliveredCodes.map(openCode)
        : [],
    isTest: o.isTest,
    createdAt: o.createdAt,
    paidAt: o.paidAt,
    completedAt: o.completedAt,
    /** Where the customer pays, while the order waits for payment */
    paymentProvider: o.paymentProvider ?? 'CASHLY',
    ...payState(o),
  };
}

const adminInclude = {
  user: { select: { id: true, email: true, name: true, phone: true } },
  product: { select: { imagePath: true, slug: true } },
  zone: { select: { id: true, code: true, nameEn: true, nameAr: true } },
  attempts: {
    orderBy: { createdAt: 'asc' },
    include: { provider: { select: { id: true, name: true, slug: true } } },
  },
  payments: orderPaymentsInclude,
} satisfies Prisma.OrderInclude;
type AdminOrder = Prisma.OrderGetPayload<{ include: typeof adminInclude }>;

function adminView(o: AdminOrder, rates: ExchangeRates | null) {
  // Orders store USD cost without a historical exchange rate, so profit uses the current rate.
  const rate = o.currency === 'USD' ? 1 : (rates?.rates[o.currency] ?? null);
  const cost = o.costUsd !== null && rate !== null ? Math.round(Number(o.costUsd) * rate * 100) / 100 : null;
  const total = Number(o.totalPrice);
  const profit = cost !== null ? Math.round((total - cost) * 100) / 100 : null;
  return {
    ...customerView(o),
    // Staff copy the supplier's own server code
    fields: fieldsOf(o.checkoutData),
    productImageUrl: uploadUrl(o.product?.imagePath ?? null),
    cost,
    profit,
    profitBasis: 'CURRENT_RATE' as const,
    marginPct: profit !== null && total > 0 ? Math.round((profit / total) * 1000) / 10 : null,
    codes: o.deliveredCodes.map(openCode),
    /** The Cashly payment page: its id (client secret), pay link (kept after payment, for support) and last status check */
    paymentInvoiceId: o.paymentInvoiceId,
    paymentUrl: o.paymentUrl,
    paymentCheckedAt: o.paymentCheckedAt,
    paymentIssue: o.paymentIssue,
    /** Its card payment pages (Just2Pay), newest first */
    payments: o.payments.map(paymentView),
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
      quantity: a.quantity,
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

/**
 * A package that can be ordered. Customers only reach what the store shows (product and its category on);
 * staff ordering from the dashboard may also buy hidden products, to test them before they go live.
 */
async function packageForSale(packageId: string, zoneId: string, staff = false) {
  const pack = await prisma.productPackage.findUnique({
    where: { id: packageId },
    select: {
      id: true,
      nameEn: true,
      nameAr: true,
      isActive: true,
      deliverTimes: true,
      prices: { where: { zoneId }, select: { price: true, zone: { select: { currencyCode: true } } } },
      productRegion: {
        select: {
          isActive: true,
          region: { select: { code: true } },
          product: {
            select: {
              id: true,
              kind: true,
              categoryId: true,
              nameEn: true,
              nameAr: true,
              isActive: true,
              category: { select: { isActive: true } },
              checkoutFields: { select: { kind: true, required: true } },
            },
          },
        },
      },
    },
  });
  const product = pack?.productRegion.product;
  const visible = product?.isActive && product.category.isActive;
  if (!pack || !product || !pack.isActive || !pack.productRegion.isActive || (!visible && !staff)) {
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
  // A password is taken only by a product set up for login top-ups: never stored or sent for any other
  if (fields.PASSWORD && !wanted.some((f) => f.kind === 'PASSWORD')) {
    throw ApiError.badRequest('This product does not take an account password');
  }
  return out;
}

async function storeOpen() {
  const settings = await getSettings();
  if (settings.maintenanceMode)
    throw new ApiError(503, 'The store is under maintenance, try again later', { code: 'ORDERS_PAUSED' });
  if (!settings.ordersEnabled)
    throw new ApiError(503, 'Orders are paused for now, try again later', { code: 'ORDERS_PAUSED' });
  return settings;
}

type OrderRequest = Omit<PlaceOrderBody, 'zoneId' | 'couponCode' | 'expectedTotal' | 'paymentProvider'>;

/**
 * The server an order was picked with, from the supplier's list: its code, its name for the order page, and the list.
 * A name sent without a list (an old order continued) finds its code. After a restart the list is read again, for a
 * moment at most.
 */
async function pickedServer(packageId: string, sentListId: string | undefined, sent: string | undefined) {
  if (!sent) return undefined;
  const saved = sentListId && serversCache.get(sentListId)?.servers;
  const none: ServerListAnswer = { listId: null, servers: [] };
  const list = saved
    ? { listId: sentListId, servers: saved }
    : await Promise.race([
        servers(packageId, true).catch(() => none),
        new Promise<ServerListAnswer>((done) => setTimeout(done, SERVER_NAME_WAIT_MS, none).unref()),
      ]);
  const same = (text: string) => text.trim().toLowerCase() === sent.trim().toLowerCase();
  const server =
    list.servers.find((x) => x.value === sent) ??
    (sentListId ? undefined : list.servers.find((x) => same(x.label)));
  return server && { ...server, listId: list.listId };
}

/** The provider of a server list opened on another package of the same game: its servers are the same there */
async function listProvider(listId: string, productId: string) {
  const item = await prisma.topup.findFirst({
    where: { id: listId, packageOffers: { some: { package: { productRegion: { productId } } } } },
    select: { providerId: true },
  });
  return item?.providerId;
}

/** Everything an order needs checked before it's placed: store open, package on sale here, fields, stock */
async function prepareOrder(zoneId: string, body: OrderRequest, staff = false) {
  const settings = await storeOpen();
  if (body.quantity > settings.maxOrderQuantity) {
    throw ApiError.badRequest(`At most ${settings.maxOrderQuantity} per order`);
  }
  const { pack, product, region } = await packageForSale(body.packageId, zoneId, staff);
  // A Steam account can own a game once
  if (product.kind === 'STEAM_GAME' && body.quantity > 1) throw ApiError.badRequest('One gift per order');
  const unitPrice = pack.prices[0]?.price;
  // 0 is a price someone forgot to fill, never a free package
  if (!unitPrice?.gt(0))
    throw ApiError.badRequest('This package is not sold in your country', { code: 'NOT_SOLD_HERE' });

  const checkoutData: Record<string, string> = checkFields(product.checkoutFields, body.fields);
  // Always saved, so the order shows where its gift goes
  if (product.kind === 'STEAM_GAME')
    checkoutData.STEAM_COUNTRY = body.fields.STEAM_COUNTRY ?? DEFAULT_STEAM_COUNTRY;
  // Kept after the password is wiped, so fulfilment never sends a login order without it
  if (checkoutData.PASSWORD) checkoutData[LOGIN_TOPUP] = 'required';
  const offers = await sellOffers(pack.id);
  if (offers.length === 0) throw ApiError.conflict('Out of stock right now', { code: 'OUT_OF_STOCK' });
  const server = await pickedServer(pack.id, body.serverListId, checkoutData.SERVER_ID);
  const listId = body.serverListId ?? server?.listId;
  if (server) {
    checkoutData.SERVER_ID = server.value;
    checkoutData[SERVER_NAME] = server.label;
  }
  if (listId) {
    // The server was picked from this provider's list: its values only mean something there
    const providerId =
      offers.find((o) => o.id === listId)?.provider.id ?? (await listProvider(listId, product.id));
    if (!providerId || !offers.some((o) => o.provider.id === providerId)) {
      throw ApiError.badRequest('That server list is out of date, pick the server again', {
        code: 'SERVER_OUTDATED',
      });
    }
    // Test orders buy nothing: a list from a supplier test mode leaves out must not make the package sold out
    if (!settings.testMode || eligibleOffers(offers, true, providerId).length > 0) {
      checkoutData.serverProviderId = providerId;
    }
  }
  const eligible = eligibleOffers(offers, settings.testMode, checkoutData.serverProviderId);
  const [cheapest] = eligible;
  if (
    product.kind === 'STEAM_GAME' &&
    cheapest &&
    (await costsMoreThanPaid(
      cheapest,
      unitPrice,
      pack.prices[0]!.zone.currencyCode,
      Number(settings.maxCostIncreasePct),
    ))
  ) {
    throw ApiError.conflict('Out of stock right now', { code: 'OUT_OF_STOCK' });
  }
  if (
    !(await hasPayableOffer(
      eligible,
      checkoutData,
      body.quantity * pack.deliverTimes,
      Number(settings.maxCostIncreasePct),
    ))
  ) {
    throw ApiError.conflict('Out of stock right now', { code: 'OUT_OF_STOCK' });
  }
  if (eligible.some((offer) => offer.adapter.quoteOrder)) checkoutData.liveSupplierQuote = 'required';
  return { settings, pack, product, region, unitPrice, checkoutData };
}

/** Would this order be accepted in this country? Throws the reason it wouldn't. Changes nothing */
export async function checkOrder(zoneId: string, body: OrderRequest, staff = false) {
  await prepareOrder(zoneId, body, staff);
}

/**
 * The order as it will be saved, without its customer or discount: checked, priced, its fields filled. basis is what
 * its discount is worked out from, when it is saved (discountForOrder).
 */
export async function orderDraft(
  zone: { id: string; currencyCode: string },
  body: OrderRequest,
  staff = false,
) {
  const { settings, pack, product, region, unitPrice, checkoutData } = await prepareOrder(
    zone.id,
    body,
    staff,
  );
  const subtotal = unitPrice.mul(body.quantity);
  const accountKey = accountKeyOf(checkoutData);
  const draft = {
    productId: product.id,
    packageId: pack.id,
    zoneId: zone.id,
    kind: product.kind,
    productNameEn: product.nameEn,
    productNameAr: product.nameAr,
    packageNameEn: pack.nameEn,
    packageNameAr: pack.nameAr,
    regionCode: region.code,
    quantity: body.quantity,
    deliverTimes: pack.deliverTimes,
    unitPrice,
    totalPrice: subtotal,
    currency: zone.currencyCode,
    accountKey,
    checkoutData: sealSecrets(checkoutData),
    isTest: settings.testMode,
  } satisfies Omit<Prisma.OrderUncheckedCreateInput, 'userId'>;
  const basis: DiscountBasis = {
    kind: product.kind,
    categoryId: product.categoryId,
    productId: product.id,
    packageId: pack.id,
    subtotal,
    deliverTimes: pack.deliverTimes,
    isTest: settings.testMode,
    accountKey,
    settings,
  };
  return { draft, basis };
}

/**
 * What an order would cost now, with the discount it would get. For the checkout: nothing is saved, no supplier is
 * asked. No user: a new customer, whose account is made with the order.
 */
export async function quote(user: { id: string; role: Role } | undefined, body: QuoteBody, staff = false) {
  const [settings, account] = await Promise.all([
    getSettings(),
    user && prisma.user.findUnique({ where: { id: user.id }, select: { zone: true } }),
  ]);
  const zone =
    account?.zone ?? (await prisma.zone.findFirst({ where: { code: 'EG', isActive: true } })) ?? undefined;
  if (!zone) throw ApiError.badRequest('Choose your country first');
  const { pack, product } = await packageForSale(body.packageId, zone.id, staff);
  const unitPrice = pack.prices[0]?.price;
  if (!unitPrice?.gt(0))
    throw ApiError.badRequest('This package is not sold in your country', { code: 'NOT_SOLD_HERE' });
  const subtotal = unitPrice.mul(body.quantity);
  const code = couponCodeField.safeParse(body.couponCode);
  const basis: DiscountBasis = {
    kind: product.kind,
    categoryId: product.categoryId,
    productId: product.id,
    packageId: pack.id,
    subtotal,
    deliverTimes: pack.deliverTimes,
    isTest: settings.testMode,
    accountKey: accountKeyOf(body.fields),
    settings,
  };
  const buyer = {
    userId: user?.id ?? null,
    isCustomer: !user || isCustomer(user),
    replaces: body.replacesOrderId,
  };
  const taken = await doubleTaken(prisma, basis, buyer);
  const priced = await priceWithDiscount(basis, buyer, code.success ? code.data : undefined);
  return {
    currency: zone.currencyCode,
    subtotal: subtotal.toString(),
    discount: priced.discount && {
      kind: priced.discount.kind,
      amount: priced.discount.amount.toString(),
      code: priced.discount.coupon?.code ?? null,
    },
    total: priced.total.toString(),
    coupon:
      body.couponCode && !code.success
        ? { code: body.couponCode, status: 'INVALID' as const, minOrder: null }
        : priced.coupon,
    firstPurchaseHeldBy: priced.firstPurchaseHeldBy,
    /** A double this customer or game account already had: the order would be refused */
    doubleTaken: taken,
  };
}

/**
 * An order whose money already arrived (a guest checkout paid on its payment page): saved as paid and handed to
 * fulfilment. The draft was priced at checkout, so the customer gets exactly what they paid for.
 */
export async function createPaidOrder(
  userId: string,
  draft: Omit<Prisma.OrderUncheckedCreateInput, 'userId'>,
  payment: {
    paymentMethod: string;
    paymentRef?: string | null;
    paymentInvoiceId?: string | null;
    paymentAmount?: string | null;
    idempotencyKey?: string;
  },
) {
  const order = await prisma.order.create({
    data: {
      ...draft,
      userId,
      status: 'PAID',
      paidAt: new Date(),
      paymentMethod: payment.paymentMethod,
      paymentRef: payment.paymentRef ?? null,
      paymentInvoiceId: payment.paymentInvoiceId ?? null,
      paymentAmount: payment.paymentAmount ?? null,
      idempotencyKey: payment.idempotencyKey,
    },
  });
  logger.info({ orderId: order.id, number: order.number, isTest: order.isTest }, 'Guest order paid');
  logOrder(
    order,
    'order.paid',
    `Order #${order.number} placed and paid at guest checkout: ${order.productNameEn} – ${order.packageNameEn} × ${order.quantity} (${order.totalPrice} ${order.currency}, ${payment.paymentMethod})${order.isTest ? ' [test]' : ''}`,
  );
  if ((await getSettings()).autoFulfill || order.isTest) wakeFulfillment();
  return order;
}

/**
 * Places an order waiting for payment. The customer pays on Cashly's page (paymentUrl); its webhook or
 * status check marks it paid (payments.service), and an admin can still mark it paid by hand.
 * In test mode the order is paid at once and delivered by test / mock provider orders.
 * idempotencyKey (checkout-register): saved on the order, so a retried request finds it instead of buying twice.
 */
export async function place(
  userId: string,
  body: PlaceOrderBody,
  zoneId?: string,
  { idempotencyKey, staff = false }: { idempotencyKey?: string; staff?: boolean } = {},
) {
  if (idempotencyKey) {
    const again = await replayOrder(userId, idempotencyKey);
    if (again) return again;
  }
  await storeOpen();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      isActive: true,
      role: true,
      zone: { select: { id: true, isActive: true, currencyCode: true } },
    },
  });
  if (!user?.isActive) throw ApiError.forbidden();
  // Staff ordering from the dashboard pick the country to buy in. A customer with no country yet buys
  // in the store country they picked, which becomes theirs (prices are per country).
  const pickedZoneId = zoneId ?? (user.zone ? undefined : body.zoneId);
  if (pickedZoneId) {
    user.zone = await prisma.zone.findUnique({
      where: { id: pickedZoneId },
      select: { id: true, isActive: true, currencyCode: true },
    });
    if (!zoneId && isCustomer(user) && user.zone?.isActive) {
      await prisma.user.update({ where: { id: userId }, data: { zoneId: user.zone.id } });
    }
  }
  if (!user.zone?.isActive) throw ApiError.badRequest('Choose your country first');

  const paymentProvider = await chosenProvider(body.paymentProvider);
  const { draft, basis } = await orderDraft(user.zone, body, staff);
  const buyer = { userId, isCustomer: isCustomer(user) };
  if (buyer.isCustomer && draft.deliverTimes > 1 && body.quantity > 1)
    throw ApiError.badRequest('A double top-up is one per order');

  let order: Order;
  try {
    order = await prisma.$transaction(async (tx) => {
      // One order of a customer at a time, so parallel requests can't each pass the count
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`place-order:${userId}`}))`;
      const unpaid = await tx.order.count({ where: { userId, status: 'PENDING_PAYMENT' } });
      if (unpaid >= MAX_UNPAID)
        throw ApiError.conflict('Pay or cancel your unpaid orders first', { code: 'UNPAID_LIMIT' });
      await assertDoubleFree(tx, basis, buyer);
      const discount = await discountForOrder(tx, basis, buyer, body);
      return tx.order.create({
        data: {
          ...draft,
          ...discount,
          userId,
          paymentProvider,
          idempotencyKey,
          ...(body.tracking && { tracking: body.tracking }),
        },
      });
    });
  } catch (err) {
    // A parallel copy of the same request made it first (and may have been the last the limit allows): answer with
    // that one
    const again =
      idempotencyKey &&
      ((err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') ||
        err instanceof ApiError)
        ? await replayOrder(userId, idempotencyKey)
        : null;
    if (again) return again;
    throw err;
  }
  logger.info({ orderId: order.id, number: order.number, isTest: order.isTest }, 'Order placed');
  logOrder(
    order,
    'order.placed',
    `Order #${order.number} placed: ${order.productNameEn} – ${order.packageNameEn} × ${order.quantity} (${order.totalPrice} ${order.currency}${discountText(order)})${order.isTest ? ' [test]' : ''}`,
  );

  // Test mode skips paying, unless Cashly runs on its sandbox: then the test order goes through its page
  if (draft.isTest && !(await canPayWith(paymentProvider, order)))
    return markPaid(order.id, { paymentMethod: 'TEST' }).then(customerView);
  // The payment page (Cashly: e-wallet / InstaPay, Just2Pay: card). Without one the order still waits for an admin's mark paid
  return customerView(await openPayment(order, paymentProvider, { justQuoted: true }));
}

/** For the activity log: ", 15 off with CODE" */
export const discountText = (o: Order) =>
  o.discountKind
    ? `, ${o.discountAmount} off${o.couponCode ? ` with ${o.couponCode}` : ': first purchase'}`
    : '';

/** The order an Idempotency-Key already made: only its own customer gets it back (with its payment page) */
async function replayOrder(userId: string, idempotencyKey: string) {
  const found = await prisma.order.findUnique({ where: { idempotencyKey } });
  if (!found) return null;
  if (found.userId !== userId)
    throw ApiError.conflict('This Idempotency-Key was already used. Send a new one');
  return customerView(await openPayment(found, found.paymentProvider ?? 'CASHLY'));
}

/** The product's picture and store link, for the account's order list ("buy again"). null once it is hidden or deleted */
const myOrderInclude = {
  product: {
    select: {
      slug: true,
      imagePath: true,
      isActive: true,
      category: { select: { isActive: true } },
    },
  },
  ...latestCardPage,
} satisfies Prisma.OrderInclude;

function myOrderView({ product, ...o }: Prisma.OrderGetPayload<{ include: typeof myOrderInclude }>) {
  return {
    ...customerView(o),
    /** What the store's checkout needs to continue an unpaid order */
    packageId: o.packageId,
    // The square picture: orders show it as a small thumbnail (the tall one is for the product page)
    productImageUrl: product ? uploadUrl(product.imagePath) : null,
    productSlug: product?.isActive && product.category.isActive ? product.slug : null,
  };
}

export async function listMine(userId: string, query: MyOrdersQuery) {
  const where: Prisma.OrderWhereInput = {
    ...(await ownOrdersWhere(userId)),
    ...(query.status && { status: query.status }),
  };
  const [rows, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      ...toSkipTake(query),
      include: myOrderInclude,
    }),
    prisma.order.count({ where }),
  ]);
  return paginated(rows.map(myOrderView), total, query);
}

export async function getMine(userId: string, id: string) {
  const order = await prisma.order.findFirst({
    where: { id, ...(await ownOrdersWhere(userId)) },
    include: {
      product: {
        select: {
          ...myOrderInclude.product.select,
          // How to redeem, shown under a delivered code
          steps: { orderBy: { sortOrder: 'asc' }, select: { textEn: true, textAr: true } },
        },
      },
      review: { select: { rating: true, comment: true, status: true } },
      attempts: { where: { status: 'COMPLETED' }, select: { quantity: true } },
      ...latestCardPage,
    },
  });
  if (!order) throw ApiError.notFound('Order not found');
  // Back from the card page: its webhook may be late or off, so ask now. The page reads the order again by itself
  if (order.status === 'PENDING_PAYMENT' && order.paymentProvider === 'JUST2PAY')
    void lookSoon(id).catch((err: unknown) =>
      logger.warn({ orderId: id, err: (err as Error).message }, 'Card payment check failed'),
    );
  const { review, attempts, ...o } = order;
  return {
    ...myOrderView(o),
    steps: o.kind === 'GIFT_CARD' ? (o.product?.steps ?? []) : [],
    review,
    canReview: o.status === 'COMPLETED' && !review && o.productId !== null,
    /** How many of quantity × deliverTimes arrived */
    deliveredUnits: attempts.reduce((sum, a) => sum + a.quantity, 0),
  };
}

/** The game accounts the customer topped up before in a product, newest first: one tap fills them in again */
const SAVED_ACCOUNTS = 5;
export async function savedAccounts(userId: string, productId: string) {
  const rows = await prisma.order.findMany({
    where: {
      ...(await ownOrdersWhere(userId)),
      productId,
      status: 'COMPLETED',
      // An invite link works once: never filled in again
      kind: { not: 'STEAM_GAME' },
      accountKey: { not: null },
      accountHidden: false,
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { accountKey: true, checkoutData: true, playerName: true },
  });
  const out = new Map<string, { key: string; fields: CheckoutFields; playerName: string | null }>();
  for (const { accountKey, checkoutData, playerName } of rows) {
    const { PASSWORD: _never, ...fields } = shownFields(checkoutData);
    const seen = out.get(accountKey!);
    if (seen) seen.playerName ??= playerName;
    else if (out.size < SAVED_ACCOUNTS) out.set(accountKey!, { key: accountKey!, fields, playerName });
  }
  return [...out.values()];
}

/** Forgets one of them (its orders stay). Ordering for it again brings it back */
export async function removeSavedAccount(userId: string, productId: string, key: string) {
  await prisma.order.updateMany({
    where: { userId, productId, accountKey: key },
    data: { accountHidden: true },
  });
}

/** The customer's new Steam invite link (and country), after theirs didn't work: the gift is bought again with it */
export async function sendSteamInvite(userId: string, id: string, inviteUrl: string, country?: string) {
  const order = await prisma.order.findFirst({
    where: { id, ...(await ownOrdersWhere(userId)) },
    select: { checkoutData: true, number: true },
  });
  if (!order) throw ApiError.notFound('Order not found');
  const checkoutData = {
    ...(order.checkoutData as Prisma.JsonObject),
    STEAM_INVITE: inviteUrl,
    ...(country && { STEAM_COUNTRY: country }),
  };
  const { count } = await prisma.order.updateMany({
    where: { id, status: 'PROCESSING', waitingFor: 'NEW_INVITE' },
    data: { checkoutData, accountKey: accountKeyOf(checkoutData), waitingFor: null, retriedAt: new Date() },
  });
  if (count === 0) throw ApiError.conflict('This order is not waiting for a new link');
  const updated = await getMine(userId, id);
  logOrder(updated, 'order.new_invite', `Customer sent a new Steam invite link for order #${order.number}`);
  wakeFulfillment();
  return updated;
}

/** The customer gives up on an order they haven't paid */
export async function cancelMine(userId: string, id: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, ...(await ownOrdersWhere(userId)), status: 'PENDING_PAYMENT' },
    data: { status: 'CANCELED' },
  });
  if (count === 0) throw ApiError.conflict('Only unpaid orders can be canceled');
  await forgetPasswords(id);
  const order = await getMine(userId, id);
  logOrder(order, 'order.cancelled', `Customer cancelled order #${order.number}`);
  return order;
}

/**
 * Checks the player ID with the providers before buying, cheapest first, until one can tell.
 * `valid: null` means no provider can check this game: the order still goes through.
 */
/** Answers kept a while: the same player checked again (typing, going back) costs no provider call */
const PLAYER_CHECK_CACHE_MS = 10 * 60 * 1000;
const playerChecks = new Map<string, { at: number; answer: PlayerCheck }>();

/** Provider calls for player checks today (Cairo date), for PROVIDER_LOOKUP_DAILY_LIMIT */
let lookupDay = '';
let lookupsToday = 0;
const cairoDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());

/** Counts one provider call against today's limit. False when the limit is used up */
function takeLookup() {
  const day = cairoDay();
  if (day !== lookupDay) {
    lookupDay = day;
    lookupsToday = 0;
  }
  lookupsToday += 1;
  if (lookupsToday === env.PROVIDER_LOOKUP_DAILY_LIMIT + 1) {
    recordActivity({
      area: 'ORDER',
      action: 'player_check.daily_limit',
      level: 'WARNING',
      message: `Daily limit of player ID checks reached (${env.PROVIDER_LOOKUP_DAILY_LIMIT}): checks answer "couldn't check" until midnight Cairo time. Orders still work. Raise PROVIDER_LOOKUP_DAILY_LIMIT if the traffic is real.`,
    });
  }
  return lookupsToday <= env.PROVIDER_LOOKUP_DAILY_LIMIT;
}

/**
 * Checks a player ID with G2Bulk and GalaxyLink, whichever provider sells the package. Public (the checkout asks before sign-up), so
 * answers are cached and provider calls are capped per IP (routes) and per day for the store (takeLookup).
 * valid null = couldn't check: the order can still be placed.
 */
/** Provider lookups (player check, server list) only for a package customers can order, or any package for staff */
async function assertLookupAllowed(packageId: string, staff: boolean) {
  const pack = await prisma.productPackage.findFirst({
    where: {
      id: packageId,
      isActive: true,
      productRegion: {
        isActive: true,
        ...(staff ? {} : { product: { isActive: true, category: { isActive: true } } }),
      },
    },
    select: { id: true },
  });
  if (!pack) throw ApiError.notFound('This package is not available');
}

export async function verifyPlayer(body: VerifyPlayerBody, staff = false): Promise<PlayerCheck> {
  await assertLookupAllowed(body.packageId, staff);
  const cacheKey = JSON.stringify([body.packageId, body.serverListId, Object.entries(body.fields).sort()]);
  const hit = playerChecks.get(cacheKey);
  if (hit && Date.now() - hit.at < PLAYER_CHECK_CACHE_MS) return hit.answer;
  const server = serversCache
    .get(body.serverListId ?? '')
    ?.servers.find((o) => o.value === body.fields.SERVER_ID?.trim());
  const answer = await checkPlayer(body, server?.label, takeLookup);
  // Only definite answers are kept: "couldn't check" may work a moment later
  if (answer.valid !== null || !answer.supported) {
    if (playerChecks.size > 5000) playerChecks.clear();
    playerChecks.set(cacheKey, { at: Date.now(), answer });
  }
  return answer;
}

/** Server lists hardly change: an hour saves provider calls (the check is public) */
const SERVERS_CACHE_MS = 60 * 60 * 1000;
const serversCache = new Map<string, { at: number; servers: { label: string; value: string }[] }>();
/** A provider whose list just failed is skipped for a few minutes, so pages don't wait on it each time */
const SERVERS_FAILED_MS = 10 * 60 * 1000;
/** A list made before G2Bulk or GalaxyLink answered is made again soon: their answer is kept once it comes */
const SERVERS_UNSURE_MS = 60 * 1000;
const serversFailed = new Map<string, number>();
/** An order never waits longer than this for its server's name */
const SERVER_NAME_WAIT_MS = 3_000;

/**
 * The servers to pick from, from the provider the order will most likely go to. Send its `listId`
 * with the order, so the order stays with a provider that knows those server values.
 */
export async function servers(packageId: string, staff = false) {
  await assertLookupAllowed(packageId, staff);
  // Many shoppers opening the same game at once ask the providers once
  const running = serversRunning.get(packageId);
  if (running) return running;
  const reading = readServers(packageId).finally(() => serversRunning.delete(packageId));
  serversRunning.set(packageId, reading);
  return reading;
}

type ServerListAnswer = { listId: string | null; servers: { label: string; value: string }[] };
const serversRunning = new Map<string, Promise<ServerListAnswer>>();

async function readServers(packageId: string): Promise<ServerListAnswer> {
  const [linked, settings] = await Promise.all([sellOffers(packageId), getSettings()]);
  // In test mode a provider it leaves out still lists its servers, after the others: the buyer gets a list to pick
  // from instead of typing a name. Real orders stay with the list's provider, so only the ones that can sell list
  const eligible = eligibleOffers(linked, settings.testMode);
  const others = settings.testMode ? linked.filter((o) => !eligible.includes(o)) : [];
  const offers = [...eligible, ...others].filter((o) => o.kind === 'TOPUP' && o.adapter.fetchServers);
  let checkers: ReturnType<typeof checkerLists> | undefined;
  for (const offer of offers) {
    const cached = serversCache.get(offer.id);
    if (cached && Date.now() - cached.at < SERVERS_CACHE_MS) {
      if (cached.servers.length < 2) continue;
      return { listId: offer.id, servers: cached.servers };
    }
    if (Date.now() - (serversFailed.get(offer.id) ?? 0) < SERVERS_FAILED_MS) continue;
    try {
      checkers ??= checkerLists(packageId);
      const [list, { known, complete }] = await Promise.all([
        offer.adapter.fetchServers!(offer.config, { sku: offer.sku }),
        checkers,
      ]);
      const servers = checkableServers(offer.provider.slug, list, known);
      // A supplier didn't answer: ask again sooner
      const at = Date.now() - (complete ? 0 : SERVERS_CACHE_MS - SERVERS_UNSURE_MS);
      serversCache.set(offer.id, { at, servers });
      // One server is no choice (e.g. a provider that only delivers to one LifeAfter server): the buyer types theirs
      if (servers.length < 2) continue;
      return { listId: offer.id, servers };
    } catch (err) {
      serversFailed.set(offer.id, Date.now());
      logger.warn({ provider: offer.provider.slug, err: (err as Error).message }, 'Server list failed');
    }
  }
  return { listId: null, servers: [] };
}

/** Where a game is sold hardly changes, and the price check before payment is live anyway */
const COUNTRIES_CACHE_MS = 6 * 60 * 60 * 1000;
/** After the supplier didn't answer, it is asked again this much later */
const COUNTRIES_RETRY_MS = 5 * 60 * 1000;
const steamCountriesCache = new Map<string, { until: number; countries: string[] }>();

/** The Steam account countries a game's edition can be sent to. Every one we know when the supplier can't tell */
export async function steamCountries(packageId: string, staff = false) {
  await assertLookupAllowed(packageId, staff);
  const known = steamCountriesCache.get(packageId);
  if (known && known.until > Date.now()) return { countries: known.countries };
  let countries: string[] | null = null;
  for (const offer of await sellOffers(packageId)) {
    try {
      const regions = await offer.adapter.fetchGiftRegions?.(offer.config, offer.sku);
      if (!regions) continue;
      countries = countriesIn(regions);
      break;
    } catch (err) {
      logger.warn(
        { provider: offer.provider.slug, err: (err as Error).message },
        'Steam gift countries failed',
      );
      countries = known?.countries ?? STEAM_COUNTRIES;
      steamCountriesCache.set(packageId, { until: Date.now() + COUNTRIES_RETRY_MS, countries });
      return { countries };
    }
  }
  if (!countries) return { countries: [] };
  if (steamCountriesCache.size > 5000) steamCountriesCache.clear();
  steamCountriesCache.set(packageId, { until: Date.now() + COUNTRIES_CACHE_MS, countries });
  return { countries };
}

// ── Payment hook ────────────────────────────────────────────────────────

/**
 * The order is paid: hand it to fulfilment. Called by an admin (and in test mode); Cashly and
 * Just2Pay payments go through payments.service settleOrder. Paying twice does nothing the second time.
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
    logOrder(
      order,
      'order.paid',
      `Order #${order.number} marked paid (${paymentMethod}${paymentRef ? `, ref ${paymentRef}` : ''})`,
    );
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
  const order = await getById(id);
  logOrder(order, 'order.retried', `Retried order #${order.number}`);
  return order;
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
    where: {
      id,
      OR: [
        { status: { in: ['PENDING_PAYMENT', 'PAID', 'FAILED'] } },
        // The supplier gave the money back and the customer never sent a new link
        { status: 'PROCESSING', waitingFor: 'NEW_INVITE' },
      ],
    },
    data: { status: 'CANCELED', ...(reason && { failureReason: reason }) },
  });
  if (count === 0) throw ApiError.conflict('This order can no longer be canceled');
  await forgetPasswords(id);
  const order = await getById(id);
  logOrder(order, 'order.cancelled', `Cancelled order #${order.number}${reason ? `: ${reason}` : ''}`);
  return order;
}

/** Records that the customer got their money back (the refund itself is done in the payment provider) */
export async function refund(id: string, reason?: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, paidAt: { not: null }, status: { in: ['FAILED', 'CANCELED', 'COMPLETED'] } },
    data: { status: 'REFUNDED', ...(reason && { adminNote: reason }) },
  });
  if (count === 0)
    throw ApiError.conflict('Only paid orders that failed, were canceled or completed can be refunded');
  await forgetPasswords(id);
  const order = await getById(id);
  logOrder(
    order,
    'order.refunded',
    `Refunded order #${order.number} (${order.totalPrice} ${order.currency})${reason ? `: ${reason}` : ''}`,
    'WARNING',
  );
  return order;
}

export async function setNote(id: string, note: string) {
  await prisma.order.update({ where: { id }, data: { adminNote: note || null } }).catch(() => {
    throw ApiError.notFound('Order not found');
  });
  const order = await getById(id);
  logOrder(order, 'order.note', `Updated the note on order #${order.number}`);
  return order;
}

/**
 * Support checked at the provider that a provider order never went through (it stayed unknown):
 * the next provider may be tried.
 */
export async function markAttemptFailed(id: string, attemptId: string) {
  // No answer saved yet and just made: the purchase call may still be running, and failing it now would buy twice
  const sending = await prisma.orderAttempt.count({
    where: {
      id: attemptId,
      orderId: id,
      status: 'UNKNOWN',
      checkedAt: null,
      createdAt: { gt: new Date(Date.now() - STILL_SENDING_MS) },
    },
  });
  if (sending > 0)
    throw ApiError.conflict('This provider order is still being sent, try again in a few minutes');
  // The customer can still accept it in Steam: bought again or refunded, they would have both
  const sent = await prisma.order.count({ where: { id, waitingFor: 'ACCEPT_GIFT' } });
  if (sent > 0)
    throw ApiError.conflict(
      'This gift is in Steam and can still be accepted. If it is not, GalaxyLink refunds it',
    );
  const { count } = await prisma.orderAttempt.updateMany({
    where: { id: attemptId, orderId: id, status: { in: ['PROCESSING', 'UNKNOWN'] } },
    data: { status: 'FAILED', error: 'Marked as failed by support' },
  });
  if (count === 0) throw ApiError.conflict('Only running or unknown provider orders can be marked failed');
  wakeFulfillment();
  const order = await getById(id);
  logOrder(order, 'order.attempt_failed', `Marked a provider order of #${order.number} as failed`, 'WARNING');
  return order;
}

/** Auto fulfil is off: send a paid order to the providers now */
export async function fulfillNow(id: string) {
  const { count } = await prisma.order.updateMany({
    where: { id, status: 'PAID' },
    data: { status: 'PROCESSING' },
  });
  if (count === 0) throw ApiError.conflict('Only paid orders waiting to be sent can be fulfilled');
  wakeFulfillment();
  const order = await getById(id);
  logOrder(order, 'order.fulfil_now', `Sent order #${order.number} to the providers`);
  return order;
}
