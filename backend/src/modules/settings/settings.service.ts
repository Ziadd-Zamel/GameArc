import { ApiError } from '../../utils/api-error';
import { env } from '../../config/env';
import { publishedKeys } from '../store-pages/store-pages.service';
import type { StoreSetting } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { just2payConfigured } from '../payments/just2pay';
import { paymentMethods } from '../payments/payment-choice';
import type { FirstPurchaseLevel, UpdateSettingsBody } from './settings.schema';

const ID = 'store';

/** Read on every order, so kept for a few seconds instead of hitting the database each time */
const CACHE_MS = 5_000;
let cached: { value: StoreSetting; at: number } | null = null;

/** The one settings row, created with the defaults the first time it is read */
export async function getSettings(): Promise<StoreSetting> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;
  // A plain read; the write (upsert) only the very first time, when the row doesn't exist yet
  const value =
    (await prisma.storeSetting.findUnique({ where: { id: ID } })) ??
    (await prisma.storeSetting.upsert({ where: { id: ID }, create: { id: ID }, update: {} }));
  cached = { value, at: Date.now() };
  return value;
}

export function view(s: StoreSetting) {
  return {
    ...s,
    maxCostIncreasePct: Number(s.maxCostIncreasePct),
    defaultMarginPct: Number(s.defaultMarginPct),
  };
}

export async function get() {
  return view(await getSettings());
}

export async function update(data: UpdateSettingsBody) {
  // Sign-up codes go by SMS: with none set up, turning them on would stop every sign-up
  if (data.requirePhoneOtp && env.SMS_PROVIDER === 'off') {
    throw ApiError.badRequest('Set up an SMS provider before asking for a sign-up code');
  }
  const { just2payEnabled, cashlyEnabled } = data;
  if (just2payEnabled !== undefined || cashlyEnabled !== undefined) {
    // One provider at a time: switching one on switches the other off, and one is always on
    const just2pay = just2payEnabled ?? !cashlyEnabled;
    if (just2pay === cashlyEnabled) throw ApiError.badRequest('Exactly one way to pay must be switched on');
    if (just2pay && !just2payConfigured()) throw ApiError.badRequest('Just2Pay is not set up on this server');
    data = { ...data, just2payEnabled: just2pay, cashlyEnabled: !just2pay };
  }
  const value = await prisma.storeSetting.update({ where: { id: ID }, data });
  cached = { value, at: Date.now() };
  return view(value);
}

/** What the store front may see: no order rules, no test mode */
export async function getPublic() {
  const s = await getSettings();
  return {
    storeNameEn: s.storeNameEn,
    storeNameAr: s.storeNameAr,
    supportEmail: s.supportEmail,
    supportPhone: s.supportPhone,
    whatsapp: s.whatsapp,
    social: {
      facebook: s.facebookUrl,
      instagram: s.instagramUrl,
      tiktok: s.tiktokUrl,
      x: s.xUrl,
      youtube: s.youtubeUrl,
      telegram: s.telegramUrl,
      discord: s.discordUrl,
    },
    /** The first-purchase discount, to tell shoppers about it; null while it is off */
    firstPurchase: s.firstPurchaseEnabled
      ? {
          levels: s.firstPurchaseLevels as FirstPurchaseLevel[],
          topupsOnly: s.firstPurchaseTopupsOnly,
        }
      : null,
    ordersEnabled: s.ordersEnabled && !s.maintenanceMode,
    maxOrderQuantity: s.maxOrderQuantity,
    /** The ways to pay that work now: each with what it takes (CARD, WALLET, INSTAPAY) */
    paymentMethods: await paymentMethods(),
    /** Sign-up and checkout-register need the SMS code: call /auth/register/send-otp first, then send `otp` */
    requirePhoneOtp: s.requirePhoneOtp,
    maintenance: {
      enabled: s.maintenanceMode,
      messageEn: s.maintenanceMessageEn,
      messageAr: s.maintenanceMessageAr,
    },
    announcement:
      s.announcementEn || s.announcementAr
        ? { textEn: s.announcementEn, textAr: s.announcementAr, url: s.announcementUrl }
        : null,
    /** Store pages that have text, for the footer links */
    pages: await publishedKeys(),
  };
}
