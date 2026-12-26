"use client";

import * as React from "react";
import { SendIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { SteamInviteField } from "@/components/features/product/steam-invite-field";
import { Button } from "@/components/ui/button";
import { useErrorMessage, useErrorToast, useSendSteamInvite } from "@/hooks";
import { findSteamInvite } from "@/lib/utils/steam-invite";

/** The old link did not work: a new one, and the game is sent again. Nothing more is paid */
export function NewSteamInvite({ id, className }: { id: string; className?: string }) {
  const t = useTranslations("Store.order.steam");
  const tp = useTranslations("Store.product");
  const send = useSendSteamInvite(id);
  const { message } = useErrorMessage(send.error);
  useErrorToast(send.error, message);
  const [link, setLink] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const inviteUrl = findSteamInvite(link);
    if (!inviteUrl) return setError(tp(link.trim() ? "invalidSteam" : "required"));
    send.mutate(inviteUrl);
  };

  return (
    <section aria-labelledby="new-invite" className={className}>
      <h2 id="new-invite" className="mb-3 font-heading text-[18px] font-extrabold text-fg-strong">
        {t("newLink")}
      </h2>
      <form noValidate onSubmit={submit} className="flex flex-col gap-3">
        <div className="rounded-[16px] bg-field-panel p-4">
          <SteamInviteField
            value={link}
            onChange={(v) => {
              setLink(v);
              setError(null);
            }}
            error={error}
          />
        </div>
        <Button type="submit" size="lg" className="w-full sm:w-fit sm:self-end" loading={send.isPending}>
          <SendIcon aria-hidden className="rtl:-scale-x-100" />
          {t("send")}
        </Button>
      </form>
    </section>
  );
}
