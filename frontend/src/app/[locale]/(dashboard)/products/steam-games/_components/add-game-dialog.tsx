"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { priceWithMargin } from "@/lib/schemas/product-package.schema";
import { type AddSteamGameFields, useAddSteamGameSchema } from "@/lib/schemas/steam-game.schema";
import { useAddSteamGame } from "../_hooks/use-steam-games";

const toNumber = (v: string) => Number(v.trim().replace(",", "."));

/** What to sell of a game and the profit to keep, with the price each edition gets */
export default function AddGameDialog({
  game,
  editions,
  children,
}: {
  game: SteamGameResult;
  editions: SteamGameEdition[];
  children: React.ReactNode;
}) {
  // Translation
  const t = useTranslations("SteamGames");
  const format = useFormatter();

  // Add hook
  const { isPending, addSteamGame } = useAddSteamGame();

  // Schema and form
  const [open, setOpen] = useState(false);
  const form = useForm<AddSteamGameFields>({
    resolver: zodResolver(useAddSteamGameSchema()),
    defaultValues: { marginPct: "", packageIds: editions.map((e) => e.packageId) },
  });
  const marginPct = useWatch({ control: form.control, name: "marginPct" });
  const margin = marginPct.trim() ? toNumber(marginPct) : NaN;

  // Submit
  function onSubmit(values: AddSteamGameFields) {
    addSteamGame({
      appId: game.appId,
      packageIds: values.packageIds,
      marginPct: toNumber(values.marginPct),
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("add_title", { name: game.name })}</DialogTitle>
          <DialogDescription>{t("add_hint")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {/* Profit */}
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
                    />
                  </FormControl>
                  <p className="text-xs leading-5 text-weaker">{t("margin_hint")}</p>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Editions */}
            <FormField
              control={form.control}
              name="packageIds"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm font-medium text-strong">{t("editions")}</p>
                  <ul className="divide-y divide-border-default rounded-xl border border-border-default">
                    {editions.map((e) => (
                      <li key={e.packageId}>
                        <label className="flex cursor-pointer items-center gap-3 p-3 text-sm">
                          <Checkbox
                            checked={field.value.includes(e.packageId)}
                            onCheckedChange={(on) =>
                              field.onChange(
                                on
                                  ? [...field.value, e.packageId]
                                  : field.value.filter((id) => id !== e.packageId),
                              )
                            }
                          />
                          <span dir="ltr" className="min-w-0 flex-1 text-start text-strong">
                            {e.name}
                          </span>
                          {e.costEgp !== null && margin >= 0 && margin <= 90 ? (
                            <span className="shrink-0 text-end">
                              <span className="block text-xs text-weaker">{t("customer_pays")}</span>
                              <span dir="ltr" className="font-semibold tabular-nums text-strong">
                                {format.number(priceWithMargin(e.costEgp, margin), {
                                  style: "currency",
                                  currency: "EGP",
                                  maximumFractionDigits: 0,
                                })}
                              </span>
                            </span>
                          ) : null}
                        </label>
                      </li>
                    ))}
                  </ul>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={isPending}>
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {t("confirm")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
