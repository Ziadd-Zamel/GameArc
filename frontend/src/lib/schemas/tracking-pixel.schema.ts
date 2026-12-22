import { useTranslations } from "next-intl";
import { z } from "zod";

export const PIXEL_PLATFORMS: PixelPlatform[] = ["GTM", "GA4", "META", "TIKTOK", "GOOGLE_ADS", "SNAP"];

/** What each platform's id looks like, and which extra fields it uses */
export const PIXEL_PLATFORM_RULES: Record<
  PixelPlatform,
  {
    pattern: RegExp;
    placeholder: string;
    /** Server-side purchases: Meta CAPI token, TikTok Events API token, GA4 Measurement Protocol API secret */
    serverToken: boolean;
    testEventCode: boolean;
    conversionLabel: boolean;
    /** Upper-case what the admin types (ids are upper-case) */
    upper: boolean;
  }
> = {
  GTM: {
    pattern: /^GTM-[A-Z0-9]{4,12}$/,
    placeholder: "GTM-XXXXXXX",
    serverToken: false,
    testEventCode: false,
    conversionLabel: false,
    upper: true,
  },
  GA4: {
    pattern: /^G-[A-Z0-9]{4,16}$/,
    placeholder: "G-XXXXXXXXXX",
    serverToken: true,
    testEventCode: false,
    conversionLabel: false,
    upper: true,
  },
  META: {
    pattern: /^\d{8,20}$/,
    placeholder: "123456789012345",
    serverToken: true,
    testEventCode: true,
    conversionLabel: false,
    upper: false,
  },
  TIKTOK: {
    pattern: /^[A-Z0-9]{10,30}$/,
    placeholder: "C4XXXXXXXXXXXXXXXXXX",
    serverToken: true,
    testEventCode: true,
    conversionLabel: false,
    upper: true,
  },
  GOOGLE_ADS: {
    pattern: /^AW-\d{6,14}$/,
    placeholder: "AW-123456789",
    serverToken: false,
    testEventCode: false,
    conversionLabel: true,
    upper: true,
  },
  SNAP: {
    pattern: /^[a-f0-9-]{20,40}$/i,
    placeholder: "1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
    serverToken: false,
    testEventCode: false,
    conversionLabel: false,
    upper: false,
  },
};

/** A store path: starts with "/", no spaces, may end with "*" to cover everything under it */
export const PIXEL_PATH = /^\/[^\s*?#]*\*?$/;
export const MAX_PIXEL_PATHS = 200;

// --- Form ---

export const useTrackingPixelSchema = () => {
  const t = useTranslations("Analytics.pixel_validation");
  return z
    .object({
      platform: z.enum(["GTM", "GA4", "META", "TIKTOK", "GOOGLE_ADS", "SNAP"]),
      name: z.string().trim().min(1, t("name_required")).max(80, t("name_max")),
      pixelId: z.string().trim().min(1, t("pixel_id_required")).max(120),
      conversionLabel: z.string().trim().max(120),
      /** A new token; empty keeps the saved one */
      serverToken: z.string().trim().max(2000),
      /** Remove the saved token */
      clearServerToken: z.boolean(),
      testEventCode: z.string().trim().max(60),
      scope: z.enum(["ALL", "PAGES"]),
      paths: z.array(z.string()).max(MAX_PIXEL_PATHS),
      isActive: z.boolean(),
    })
    .superRefine((v, ctx) => {
      const rules = PIXEL_PLATFORM_RULES[v.platform];
      if (v.pixelId && !rules.pattern.test(v.pixelId)) {
        ctx.addIssue({
          code: "custom",
          path: ["pixelId"],
          message: t("pixel_id_format", { example: rules.placeholder }),
        });
      }
      if (v.serverToken && v.serverToken.length < 10) {
        ctx.addIssue({ code: "custom", path: ["serverToken"], message: t("token_short") });
      }
      if (v.scope === "PAGES" && v.paths.length === 0) {
        ctx.addIssue({ code: "custom", path: ["paths"], message: t("paths_required") });
      }
    });
};
export type TrackingPixelFields = z.input<ReturnType<typeof useTrackingPixelSchema>>;

// --- Services ---

const pixelBody = z.object({
  platform: z.enum(["GTM", "GA4", "META", "TIKTOK", "GOOGLE_ADS", "SNAP"]),
  name: z.string().trim().min(1).max(80),
  pixelId: z.string().trim().min(1).max(120),
  conversionLabel: z.string().trim().max(120).nullable().optional(),
  serverToken: z.string().trim().min(10).max(2000).nullable().optional(),
  testEventCode: z.string().trim().max(60).nullable().optional(),
  scope: z.enum(["ALL", "PAGES"]),
  paths: z.array(z.string().max(255).regex(PIXEL_PATH)).max(MAX_PIXEL_PATHS),
  isActive: z.boolean(),
});

export const createTrackingPixelSchema = pixelBody;
export const updateTrackingPixelSchema = pixelBody.partial().extend({ id: z.uuid() });
export const trackingPixelIdSchema = z.object({ id: z.uuid() });
