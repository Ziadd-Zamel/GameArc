"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, Loader2 } from "lucide-react";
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
import { type LowBalanceAlertFields, useLowBalanceAlertSchema } from "@/lib/schemas/provider.schema";
import { useSetLowBalanceAlert } from "../../_hooks/use-provider";

type LowBalanceAlertDialogProps = {
  provider: Provider;
  /** The currency the alert is in (the provider's price currency) */
  currency: string;
};

/** Sets the amount under which the balance card warns. Empty turns the warning off. */
export default function LowBalanceAlertDialog({ provider, currency }: LowBalanceAlertDialogProps) {
  const t = useTranslations("Providers");
  const [open, setOpen] = useState(false);

  const { isPending, setLowBalanceAlert } = useSetLowBalanceAlert({ onSuccess: () => setOpen(false) });

  const schema = useLowBalanceAlertSchema();
  const form = useForm<LowBalanceAlertFields>({
    resolver: zodResolver(schema),
    values: { amount: provider.lowBalanceAlert ? String(Number(provider.lowBalanceAlert)) : "" },
  });

  function onSubmit({ amount }: LowBalanceAlertFields) {
    setLowBalanceAlert({ id: provider.id, lowBalanceAlert: amount === "" ? null : Number(amount) });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="md" className="rounded-lg">
          <Bell className="size-4" />
          {t("set_alert")}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <DialogHeader>
              <DialogTitle>{t("alert_title")}</DialogTitle>
              <DialogDescription>{t("alert_description", { currency })}</DialogDescription>
            </DialogHeader>

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("alert_amount", { currency })}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      dir="ltr"
                      inputMode="decimal"
                      placeholder="50"
                      inputSize="dashboard"
                      radius="sm"
                      autoFocus
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              {provider.lowBalanceAlert !== null ? (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="rounded-lg"
                  disabled={isPending}
                  onClick={() => setLowBalanceAlert({ id: provider.id, lowBalanceAlert: null })}
                >
                  {t("alert_turn_off")}
                </Button>
              ) : null}
              <Button type="submit" size="lg" className="rounded-lg" disabled={isPending}>
                {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
