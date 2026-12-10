"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { PhoneInput } from "@/components/shared/form/phone-input";
import PageHeader from "@/components/shared/page-header";
import { ZoneFlag, zoneName } from "@/components/shared/zone-with-flag";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";
import {
  type CustomerFields,
  useCustomerSchema,
} from "@/lib/schemas/customer.schema";
import { useUpdateCustomer } from "../../../_hooks/use-customer";
import { toLocalPhone } from "../../../_lib/customer-phone";
import { DASHBOARD_PATH } from "@/config/routes";

export default function CustomerForm({ customer }: { customer: Customer }) {
  // Translation
  const t = useTranslations("Customers");
  const locale = useLocale();
  const router = useRouter();

  // Zone: the phone is edited after its fixed dial code. A customer without a zone keeps the full number, read-only.
  const zone = customer.zone;
  const dialCode = zone?.dialCode ?? "+";

  // Customer hook
  const { isPending, updateCustomer } = useUpdateCustomer();

  // Schema and form
  const customerSchema = useCustomerSchema();
  const form = useForm<CustomerFields>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: customer.name ?? "",
      email: customer.email,
      phone: toLocalPhone(customer.phone, dialCode),
      isActive: customer.isActive,
    },
  });

  // Submit
  function onSubmit(values: CustomerFields) {
    updateCustomer({ id: customer.id, dialCode, ...values });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Header */}
        <PageHeader
          breadcrumbs={[
            { label: t("title"), href: `${DASHBOARD_PATH}/customers` },
            { label: customer.name || customer.email },
          ]}
          action={
            <>
              <Button
                type="submit"
                disabled={isPending}
                size="lg"
                className="rounded-lg"
              >
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {isPending ? t("saving") : t("save")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="rounded-lg"
                onClick={() => router.push(`${DASHBOARD_PATH}/customers`)}
              >
                {t("cancel")}
              </Button>
            </>
          }
        />

        <Card className="mx-auto p-4">
          <div className="mx-auto w-full lg:w-150">
            <CardContent className="space-y-2 px-0">
              {/* Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>{t("name")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        inputSize="dashboard"
                        radius="sm"
                        placeholder={t("name_placeholder")}
                      />
                    </FormControl>
                    <div className="min-h-5">
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Email and phone */}
              <div className="flex flex-col items-start gap-4 sm:flex-row">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="w-full sm:w-1/2">
                      <FormLabel>{t("email")}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          dir="ltr"
                          inputSize="dashboard"
                          radius="sm"
                        />
                      </FormControl>
                      <div className="min-h-5">
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem className="w-full sm:w-1/2">
                      <FormLabel>{t("phone")}</FormLabel>
                      <FormControl>
                        {zone ? (
                          <PhoneInput
                            {...field}
                            zone={zone}
                            placeholder="1012345678"
                          />
                        ) : (
                          <Input
                            {...field}
                            value={customer.phone ?? ""}
                            dir="ltr"
                            inputSize="dashboard"
                            radius="sm"
                            disabled
                          />
                        )}
                      </FormControl>
                      <div className="min-h-5">
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              </div>

              {/* Zone (read-only, like Acwady) and status */}
              <div className="flex flex-col items-start gap-4 sm:flex-row">
                <div className="w-full space-y-2 sm:w-1/2">
                  <span className="text-sm font-medium text-strong">
                    {t("zone")}
                  </span>
                  <div className="flex h-10 items-center gap-2 rounded-sm border border-border-default bg-surface-neutral px-3 text-sm text-strong">
                    {zone ? (
                      <>
                        <ZoneFlag zone={zone} />
                        {zoneName(zone, locale)}
                      </>
                    ) : (
                      "—"
                    )}
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="w-full sm:w-1/2">
                      <FormLabel>{t("status")}</FormLabel>
                      <Select
                        onValueChange={(value) =>
                          field.onChange(value === "active")
                        }
                        value={field.value ? "active" : "blocked"}
                      >
                        <FormControl>
                          <SelectTrigger size="dashboard" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">{t("active")}</SelectItem>
                          <SelectItem value="blocked">
                            {t("blocked")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="min-h-5">
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </div>
        </Card>
      </form>
    </Form>
  );
}
