import { useTranslations } from "next-intl";
import { z } from "zod";

// --- Add a game (form) ---

export const useAddSteamGameSchema = () => {
  const t = useTranslations("SteamGames");
  return z.object({
    marginPct: z
      .string()
      .trim()
      .refine((v) => /^\d{1,2}([.,]\d{1,2})?$/.test(v) && Number(v.replace(",", ".")) <= 90, {
        message: t("margin_invalid"),
      }),
    packageIds: z.array(z.number()).min(1, { message: t("editions_required") }),
  });
};

export type AddSteamGameFields = z.infer<ReturnType<typeof useAddSteamGameSchema>>;

// --- Services (server) ---

export const addSteamGameSchema = z
  .object({
    appId: z.number().int().positive(),
    packageIds: z.array(z.number().int().positive()).min(1).max(20),
    marginPct: z.number().min(0).max(90),
  })
  .strict();

export const refreshSteamGamesSchema = z.object({}).strict();
