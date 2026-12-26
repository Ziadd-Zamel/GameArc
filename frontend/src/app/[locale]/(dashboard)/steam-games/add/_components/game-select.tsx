"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { SectionCard } from "@/components/shared/section-card";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { findSteamGames } from "../../_hooks/use-steam-games";
import GamePicture from "../../_components/game-picture";

/** Pick the game: the written ones first, any other by its name or AppID */
export default function GameSelect({
  chosen,
  isLoading,
  onChoose,
}: {
  chosen: SteamGameResult | null;
  /** The chosen game's page is being filled in */
  isLoading: boolean;
  onChoose: (game: SteamGameResult) => void;
}) {
  const t = useTranslations("SteamGames");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Waits for the typing to stop
  const [term, setTerm] = useState("");
  useEffect(() => {
    const id = window.setTimeout(() => setTerm(search.trim()), 350);
    return () => window.clearTimeout(id);
  }, [search]);

  const { data, isFetching, error } = useQuery({
    queryKey: ["steam-games", term],
    queryFn: () => findSteamGames(term),
    enabled: open,
    staleTime: 60_000,
  });
  // The ones to add first
  const games = data?.toSorted((a, b) => Number(Boolean(a.product)) - Number(Boolean(b.product)));

  return (
    <SectionCard title={t("game")}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={isLoading}
            className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-border-default bg-surface-neutral px-3 py-2 text-start text-sm outline-none transition-colors hover:border-border-weaker focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            {chosen && !isLoading ? <GamePicture url={chosen.imageUrl} className="w-20" /> : null}
            <span className="min-w-0 flex-1">
              {isLoading ? (
                <span className="flex items-center gap-2 text-weak">
                  <Loader2 className="size-4 animate-spin" />
                  {t("filling_in")}
                </span>
              ) : chosen ? (
                <>
                  <span className="block truncate font-semibold text-strong">
                    <bdi>{chosen.name}</bdi>
                  </span>
                  <span className="block text-xs leading-5 text-weaker">
                    {t(chosen.ready ? "ready_note" : "texts_note")}
                  </span>
                </>
              ) : (
                <span className="text-weaker">{t("choose_game")}</span>
              )}
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-weaker" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
          {/* The supplier does the searching */}
          <Command shouldFilter={false}>
            <CommandInput
              value={search}
              onValueChange={setSearch}
              placeholder={t("search")}
              maxLength={100}
            />
            <CommandList className="max-h-96">
              {error ? (
                <p className="px-4 py-6 text-center text-sm text-error">{error.message}</p>
              ) : !games ? (
                <p className="flex justify-center py-6">
                  <Loader2 className="size-5 animate-spin text-brand-primary" />
                </p>
              ) : games.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-weaker">{t("no_results")}</p>
              ) : (
                <CommandGroup className={isFetching ? "opacity-60" : undefined}>
                  {games.map((game) => {
                    const sold = game.editions.some((e) => e.price !== null);
                    return (
                      <CommandItem
                        key={game.appId}
                        value={String(game.appId)}
                        disabled={Boolean(game.product) || !sold}
                        onSelect={() => {
                          setOpen(false);
                          if (game.appId !== chosen?.appId) onChoose(game);
                        }}
                        className="gap-3 py-2"
                      >
                        <GamePicture url={game.imageUrl} className="w-16" />
                        <bdi className="min-w-0 flex-1 truncate">{game.name}</bdi>
                        {game.product || !sold ? (
                          <span className="shrink-0 text-xs text-weaker">
                            {t(game.product ? "already_added" : "not_sold")}
                          </span>
                        ) : game.appId === chosen?.appId ? (
                          <Check className="size-4 text-brand-primary" />
                        ) : null}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <p className="mt-2 text-xs leading-5 text-weaker">{t("find_hint")}</p>
    </SectionCard>
  );
}
