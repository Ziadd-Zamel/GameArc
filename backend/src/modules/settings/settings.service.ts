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
    maintenance: {
      enabled: s.maintenanceMode,
      messageEn: s.maintenanceMessageEn,
      messageAr: s.maintenanceMessageAr,
    },
  };
}
