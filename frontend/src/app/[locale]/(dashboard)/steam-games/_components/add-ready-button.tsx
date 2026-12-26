"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ListPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { type AddReadyGamesFields, toPercent, useAddReadyGamesSchema } from "@/lib/schemas/steam-game.schema";
import { findSteamGames, useAddReadyGames } from "../_hooks/use-steam-games";
import GamePicture from "./game-picture";

/** Adds every famous game whose page is written and that isn't in the store yet, hidden, with one profit */
export default function AddReadyButton() {
  const t = useTranslations("SteamGames");
  const [open, setOpen] = useState(false);
  const { isPending, done, addReadyGames } = useAddReadyGames();

  const { data, error, isFetching } = useQuery({
    queryKey: ["steam-games", ""],
    queryFn: () => findSteamGames(""),
    enabled: open && !isPending,
  });
  const games = data?.filter((g) => !g.product && g.editions.some((e) => e.price !== null));

  const form = useForm<AddReadyGamesFields>({
    resolver: zodResolver(useAddReadyGamesSchema()),
    defaultValues: { marginPct: "" },
  });

  function onSubmit({ marginPct }: AddReadyGamesFields) {
    if (!games?.length) return;
    addReadyGames({ games, marginPct: toPercent(marginPct) ?? 0 }, { onSuccess: () => setOpen(false) });
  }

  return (
    // It stays open while games are being added
    <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="md" className="rounded-lg">
          <ListPlus className="size-4" />
          {t("add_ready")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("add_ready")}</DialogTitle>
          <DialogDescription>{t("add_ready_hint")}</DialogDescription>
        </DialogHeader>
        {error ? (
          <p className="py-6 text-center text-sm text-error">{error.message}</p>
        ) : !games || isFetching ? (
          <p className="flex justify-center py-6">
            <Loader2 className="size-5 animate-spin text-brand-primary" />
          </p>
        ) : games.length === 0 ? (
          <p className="py-6 text-center text-sm text-weaker">{t("all_added")}</p>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="min-w-0 space-y-4">
              <ul className="max-h-64 divide-y divide-border-default overflow-y-auto rounded-xl bg-surface-neutral px-3">
                {games.map((g) => (
                  <li key={g.appId} className="flex items-center gap-3 py-2 text-sm text-strong">
                    <GamePicture url={g.imageUrl} className="w-14" />
                    <bdi className="min-w-0 flex-1 truncate">{g.name}</bdi>
                  </li>
                ))}
              </ul>
              <FormField
                control={form.control}
                name="marginPct"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("margin")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        dir="ltr"
                        inputMode="decimal"
                        placeholder="15"
                        inputSize="dashboard"
                        radius="sm"
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" size="lg" className="w-full rounded-lg" disabled={isPending}>
                  {isPending && <Loader2 className="size-4 animate-spin" />}
                  {isPending
                    ? t("adding", { done, total: games.length })
                    : t("add_count", { count: games.length })}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
