"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import {
  type AddSteamGameFields,
  type SteamGamePage,
  toPercent,
  useAddSteamGameSchema,
} from "@/lib/schemas/steam-game.schema";
import ProductForm from "../../../products/add-edit-products/[[...slugs]]/_components/product-form";
import { useAddSteamGame, useDraftSteamGame } from "../../_hooks/use-steam-games";
import GameSelect from "./game-select";
import NewEditions from "./new-editions";

/** Add a Steam game: choose it, and the product form opens filled in, to check and change before saving */
export default function AddGame() {
  // Translation
  const t = useTranslations("SteamGames");

  const [chosen, setChosen] = useState<{ game: SteamGameResult; draft: SteamGameDraft } | null>(null);
  const [, setTab] = useQueryState("tab");

  // Hooks
  const { isPending: isLoading, draftSteamGame } = useDraftSteamGame();
  const { addSteamGame } = useAddSteamGame();

  // The profit and editions have a form of their own, checked when the page is saved
  const form = useForm<AddSteamGameFields>({
    resolver: zodResolver(useAddSteamGameSchema()),
    defaultValues: { marginPct: "", packageIds: [] },
  });

  function choose(game: SteamGameResult) {
    draftSteamGame(game.appId, {
      onSuccess: (draft) => {
        form.setValue(
          "packageIds",
          game.editions.filter((e) => e.price !== null).map((e) => e.packageId),
        );
        form.clearErrors();
        setChosen({ game, draft });
      },
    });
  }

  function onAdd(page: SteamGamePage) {
    if (!chosen) return;
    void form.handleSubmit(
      ({ packageIds, marginPct }) =>
        addSteamGame({ appId: chosen.game.appId, packageIds, marginPct: toPercent(marginPct) ?? 0, page }),
      // The mistake is on the editions tab
      () => void setTab("packages"),
    )();
  }

  return (
    <ProductForm
      // Another game: the form opens again with its page
      key={chosen?.game.appId ?? "none"}
      categories={[]}
      newSteamGame={{
        draft: chosen?.draft ?? null,
        onAdd,
        picker: <GameSelect chosen={chosen?.game ?? null} isLoading={isLoading} onChoose={choose} />,
      }}
      steamEditions={
        chosen ? (
          <NewEditions form={form} game={chosen.game} />
        ) : (
          <SectionCard title={t("editions_and_prices")}>
            <p className="py-6 text-center text-sm text-weaker">{t("choose_first")}</p>
          </SectionCard>
        )
      }
    />
  );
}
