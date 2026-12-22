"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import PasswordInput from "@/components/shared/form/password-input";
import { Badge } from "@/components/ui/badge";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import {
  PIXEL_PLATFORM_RULES,
  PIXEL_PLATFORMS,
  type TrackingPixelFields,
  useTrackingPixelSchema,
} from "@/lib/schemas/tracking-pixel.schema";
import { cn } from "@/lib/utils/cn";
import { useSaveTrackingPixel } from "../_hooks/use-pixels";
import PathPicker from "./path-picker";
import { PlatformIcon } from "./platform-icon";

const defaults = (pixel?: TrackingPixel): TrackingPixelFields => ({
  platform: pixel?.platform ?? "META",
  name: pixel?.name ?? "",
  pixelId: pixel?.pixelId ?? "",
  conversionLabel: pixel?.conversionLabel ?? "",
  serverToken: "",
  clearServerToken: false,
  testEventCode: pixel?.testEventCode ?? "",
  scope: pixel?.scope ?? "ALL",
  paths: pixel?.paths ?? [],
  isActive: pixel?.isActive ?? true,
});

/** What the API gets: fields the platform doesn't use are cleared; the token is only sent when it changes */
function buildBody(values: TrackingPixelFields, pixel?: TrackingPixel): Partial<TrackingPixelBody> {
  const rules = PIXEL_PLATFORM_RULES[values.platform];
  const body: Partial<TrackingPixelBody> = {
    platform: values.platform,
    name: values.name.trim(),
    pixelId: values.pixelId.trim(),
    conversionLabel: rules.conversionLabel ? values.conversionLabel.trim() || null : null,
    testEventCode: rules.testEventCode ? values.testEventCode.trim() || null : null,
    scope: values.scope,
    paths: values.scope === "PAGES" ? values.paths : [],
    isActive: values.isActive,
  };
  const token = values.serverToken.trim();
  if (!rules.serverToken) {
    if (pixel?.hasServerToken) body.serverToken = null;
  } else if (token) {
    body.serverToken = token;
  } else if (values.clearServerToken) {
    body.serverToken = null;
  }
  return body;
}

interface PixelDialogProps {
  pixel?: TrackingPixel;
  pathOptions: PixelPathOption[];
  children: React.ReactNode;
}

/** Add a pixel, or change one when `pixel` is given */
export default function PixelDialog({ pixel, pathOptions, children }: PixelDialogProps) {
  // Translation
  const t = useTranslations("Analytics");

  // Save hook
  const { isPending, saveTrackingPixel } = useSaveTrackingPixel();

  // Schema and form
  const [open, setOpen] = useState(false);
  const form = useForm<TrackingPixelFields>({
    resolver: zodResolver(useTrackingPixelSchema()),
    defaultValues: defaults(pixel),
  });
  const [platform, scope, clearServerToken] = useWatch({
    control: form.control,
    name: ["platform", "scope", "clearServerToken"],
  });
  const rules = PIXEL_PLATFORM_RULES[platform];

  function onOpenChange(next: boolean) {
    if (next) form.reset(defaults(pixel));
    setOpen(next);
  }

  // Submit
  function onSubmit(values: TrackingPixelFields) {
    saveTrackingPixel({ id: pixel?.id, ...buildBody(values, pixel) }, { onSuccess: () => setOpen(false) });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{pixel ? t("edit_pixel") : t("add_pixel")}</DialogTitle>
          <DialogDescription>{t("pixel_dialog_hint")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {/* Platform */}
            <FormField
              control={form.control}
              name="platform"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("platform_label")}</FormLabel>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup">
                    {PIXEL_PLATFORMS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        role="radio"
                        aria-checked={field.value === p}
                        onClick={() => field.onChange(p)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl border p-2.5 text-start text-sm font-medium transition-colors",
                          field.value === p
                            ? "border-brand-primary bg-brand-primary-weakest text-strong"
                            : "border-border-default text-weak hover:bg-surface-neutral",
                        )}
                      >
                        <PlatformIcon platform={p} className="size-8 rounded-lg" />
                        <span className="leading-tight">{t(`platform.${p}`)}</span>
                      </button>
                    ))}
                  </div>
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("pixel_name")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t("pixel_name_placeholder")}
                        inputSize="dashboard"
                        radius="sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pixelId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t(`pixel_id_label.${platform}`)}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        onChange={(e) =>
                          field.onChange(rules.upper ? e.target.value.toUpperCase() : e.target.value)
                        }
                        dir="ltr"
                        placeholder={rules.placeholder}
                        className="font-mono"
                        inputSize="dashboard"
                        radius="sm"
                        autoComplete="off"
                      />
                    </FormControl>
                    <FormDescription>{t(`pixel_id_hint.${platform}`)}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {rules.conversionLabel ? (
              <FormField
                control={form.control}
                name="conversionLabel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("conversion_label")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        dir="ltr"
                        placeholder="AbCdEfGhIjKlMnOp"
                        className="font-mono"
                        inputSize="dashboard"
                        radius="sm"
                        autoComplete="off"
                      />
                    </FormControl>
                    <FormDescription>{t("conversion_label_hint")}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            {rules.serverToken ? (
              <FormField
                control={form.control}
                name="serverToken"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <FormLabel>{t(`server_token_label.${platform}`)}</FormLabel>
                      {pixel?.hasServerToken ? (
                        clearServerToken ? (
                          <span className="flex items-center gap-2">
                            <Badge variant="error" tone="subtle" shape="rounded">
                              {t("token_will_remove")}
                            </Badge>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => form.setValue("clearServerToken", false)}
                            >
                              <Undo2 className="size-3.5" />
                              {t("undo")}
                            </Button>
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Badge variant="success" tone="subtle" shape="rounded" className="gap-1">
                              <KeyRound className="size-3.5" />
                              {t("token_set")}
                            </Badge>
                            <Button
                              type="button"
                              variant="danger-soft"
                              size="sm"
                              className="rounded-md"
                              onClick={() => {
                                form.setValue("clearServerToken", true);
                                form.setValue("serverToken", "");
                              }}
                            >
                              {t("token_remove")}
                            </Button>
                          </span>
                        )
                      ) : null}
                    </div>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        dir="ltr"
                        disabled={clearServerToken}
                        placeholder={
                          pixel?.hasServerToken ? t("token_keep_placeholder") : t("token_placeholder")
                        }
                        inputSize="dashboard"
                        radius="sm"
                        autoComplete="new-password"
                      />
                    </FormControl>
                    <FormDescription>{t(`server_token_hint.${platform}`)}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            {rules.testEventCode ? (
              <FormField
                control={form.control}
                name="testEventCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("test_event_code")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        dir="ltr"
                        placeholder="TEST12345"
                        className="font-mono"
                        inputSize="dashboard"
                        radius="sm"
                        autoComplete="off"
                      />
                    </FormControl>
                    <FormDescription>{t("test_event_code_hint")}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            {/* Where it runs */}
            <FormField
              control={form.control}
              name="scope"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("scope")}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                    >
                      {(["ALL", "PAGES"] as const).map((s) => (
                        <label
                          key={s}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                            field.value === s
                              ? "border-brand-primary bg-brand-primary-weakest"
                              : "border-border-default hover:bg-surface-neutral",
                          )}
                        >
                          <RadioGroupItem value={s} className="mt-0.5" />
                          <span className="flex flex-col gap-0.5">
                            <span className="text-sm font-semibold text-strong">
                              {s === "ALL" ? t("scope_all") : t("scope_pages")}
                            </span>
                            <span className="text-xs text-weaker">
                              {s === "ALL" ? t("scope_all_hint") : t("scope_pages_hint")}
                            </span>
                          </span>
                        </label>
                      ))}
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {scope === "PAGES" ? (
              <FormField
                control={form.control}
                name="paths"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{t("pages")}</FormLabel>
                    <PathPicker
                      value={field.value}
                      onChange={field.onChange}
                      options={pathOptions}
                      invalid={Boolean(fieldState.error)}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 rounded-xl bg-surface-neutral p-3">
                  <div className="flex flex-col gap-0.5">
                    <FormLabel className="text-strong">{t("active")}</FormLabel>
                    <span className="text-xs text-weaker">{t("active_hint")}</span>
                  </div>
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
