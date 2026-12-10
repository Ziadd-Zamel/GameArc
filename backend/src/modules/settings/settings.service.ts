import type { StoreSetting } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import type { UpdateSettingsBody } from './settings.schema';

const ID = 'store';

/** Read on every order, so kept for a few seconds instead of hitting the database each time */
const CACHE_MS = 5_000;
let cached: { value: StoreSetting; at: number } | null = null;

/** The one settings row, created with the defaults the first time it is read */
export async function getSettings(): Promise<StoreSetting> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;
  const value = await prisma.storeSetting.upsert({ where: { id: ID }, create: { id: ID }, update: {} });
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
  await getSettings();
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
    ordersEnabled: s.ordersEnabled && !s.maintenanceMode,
    maxOrderQuantity: s.maxOrderQuantity,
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
    pages: STORE_PAGES.filter((key) => {
      const [en, ar] = PAGE_FIELDS[key];
      return Boolean(s[en] || s[ar]);
    }),
  };
}

export const STORE_PAGES = ['about', 'terms', 'privacy', 'refund'] as const;
export type StorePage = (typeof STORE_PAGES)[number];
const PAGE_FIELDS = {
  about: ['aboutEn', 'aboutAr'],
  terms: ['termsEn', 'termsAr'],
  privacy: ['privacyEn', 'privacyAr'],
  refund: ['refundPolicyEn', 'refundPolicyAr'],
} as const satisfies Record<StorePage, readonly [keyof StoreSetting, keyof StoreSetting]>;

/** A store text page (terms, privacy…), or null when it has no text */
export async function getPage(key: StorePage) {
  const s = await getSettings();
  const [en, ar] = PAGE_FIELDS[key];
  if (!s[en] && !s[ar]) return null;
  return {
    key,
    contentEn: s[en] as string | null,
    contentAr: s[ar] as string | null,
    updatedAt: s.updatedAt,
  };
}
