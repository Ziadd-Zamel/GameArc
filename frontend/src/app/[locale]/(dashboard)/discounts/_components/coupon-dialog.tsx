"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import FormDatePicker from "@/components/shared/form/form-date-picker";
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { type CouponBody, type CouponFields, useCouponSchema } from "@/lib/schemas/coupon.schema";
import { useSaveCoupon } from "../_hooks/use-coupons";
import DiscountRuleFields, { NumberInput } from "./discount-rule-fields";
import TargetPicker from "./target-picker";

const text = (n: number | null | undefined) => (n ? String(n) : "");
const number = (v: string) => (v ? Number(v) : null);
const day = (iso: string | null | undefined) => (iso ? format(new Date(iso), "yyyy-MM-dd") : null);

const defaults = (c?: Coupon): CouponFields => ({
  code: c?.code ?? "",
  type: c?.type ?? "FIXED",
  value: text(c?.value),
  maxDiscount: text(c?.maxDiscount),
  minOrder: text(c?.minOrder),
  startsOn: day(c?.startsAt),
  endsOn: day(c?.endsAt),
  maxUses: text(c?.maxUses),
  // Once per customer unless changed
  maxUsesPerUser: c ? text(c.maxUsesPerUser) : "1",
  targets: c?.targets ?? [],
  isActive: c?.isActive ?? true,
});

function toBody(v: CouponFields): CouponBody {
  const ids = (type: CouponTarget["type"]) => v.targets.filter((x) => x.type === type).map((x) => x.id);
  return {
    code: v.code,
    type: v.type,
    value: Number(v.value),
    maxDiscount: v.type === "PERCENT" ? number(v.maxDiscount) : null,
    minOrder: number(v.minOrder),
    startsAt: v.startsOn ? new Date(`${v.startsOn}T00:00:00`).toISOString() : null,
    endsAt: v.endsOn ? new Date(`${v.endsOn}T23:59:59.999`).toISOString() : null,
    maxUses: number(v.maxUses),
    maxUsesPerUser: number(v.maxUsesPerUser),
    categoryIds: ids("CATEGORY"),
    productIds: ids("PRODUCT"),
    packageIds: ids("PACKAGE"),
    isActive: v.isActive,
  };
}

/** Add a coupon, or change one when `coupon` is given */
export default function CouponDialog({ coupon, children }: { coupon?: Coupon; children: React.ReactNode }) {
  // Translation
  const t = useTranslations("Discounts");

  // Save hook
  const { isPending, saveCoupon } = useSaveCoupon();

  // Schema and form
  const [open, setOpen] = useState(false);
  const form = useForm<CouponFields>({
    resolver: zodResolver(useCouponSchema()),
    defaultValues: defaults(coupon),
  });

  function onOpenChange(next: boolean) {
    if (next) form.reset(defaults(coupon));
    setOpen(next);
  }

  // Submit
  function onSubmit(values: CouponFields) {
    saveCoupon({ id: coupon?.id, ...toBody(values) }, { onSuccess: () => setOpen(false) });
  }

  const uses = (name: "maxUses" | "maxUsesPerUser") => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t(name === "maxUses" ? "max_uses" : "max_uses_per_user")}</FormLabel>
          <FormControl>
            <NumberInput {...field} />
          </FormControl>
          <FormDescription>{t("empty_no_limit")}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
  const date = (name: "startsOn" | "endsOn") => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t(name === "startsOn" ? "starts" : "ends")}</FormLabel>
          <FormDatePicker
            size="dashboard"
            value={field.value}
            onChange={field.onChange}
            placeholder={t(name === "startsOn" ? "starts_now" : "ends_never")}
          />
          {field.value ? (
            <button
              type="button"
              className="w-fit text-xs font-medium text-brand-primary underline"
              onClick={() => field.onChange(null)}
            >
              {t("clear_date")}
            </button>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{coupon ? t("edit_coupon") : t("add_coupon")}</DialogTitle>
          <DialogDescription>{t("safety_note")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("code")}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase().replace(/\s/g, ""))}
                      dir="ltr"
                      maxLength={30}
                      placeholder="WELCOME20"
                      className="font-mono"
                      inputSize="dashboard"
                      radius="sm"
                      autoComplete="off"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DiscountRuleFields control={form.control} />
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {uses("maxUses")}
              {uses("maxUsesPerUser")}
              {date("startsOn")}
              {date("endsOn")}
            </div>
            <FormField
              control={form.control}
              name="targets"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("targets")}</FormLabel>
                  <TargetPicker value={field.value} onChange={field.onChange} />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 rounded-xl bg-surface-neutral p-3">
                  <FormLabel className="text-strong">{t("active")}</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" className="rounded-lg" onClick={() => setOpen(false)}>
                {t("cancel")}
              </Button>
              <Button type="submit" className="rounded-lg" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
