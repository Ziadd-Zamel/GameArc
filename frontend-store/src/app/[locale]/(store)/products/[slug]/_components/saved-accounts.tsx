"use client";

import * as React from "react";
import { CheckIcon, UserRoundIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { useRemoveSavedAccount, useSavedAccounts, useSession } from "@/hooks";

/*
 * The game accounts this customer topped up before in this product (from their delivered orders): one tap fills the
 * account step in, × forgets one. Nothing shows signed out or before the first delivered order.
 */
export function SavedAccounts({
  productId,
  current,
  onPick,
}: {
  productId: string;
  current: CheckoutFieldValues;
  onPick: (account: SavedAccount) => void;
}) {
  const t = useTranslations("Store.product.saved");
  const session = useSession();
  const { data } = useSavedAccounts(productId, Boolean(session.data));
  const remove = useRemoveSavedAccount(productId);
  const id = React.useId();
  if (!session.data || !data?.length) return null;

  return (
    <div className="mb-4 flex flex-col gap-2">
      <h3 id={id} className="text-[14px] font-semibold text-fg-strong">
        {t("title")}
      </h3>
      <ul aria-labelledby={id} className="grid gap-2 sm:grid-cols-2">
        {data.map((a) => {
          const main = a.fields.PLAYER_ID ?? a.fields.USERNAME ?? a.fields.EMAIL ?? a.fields.PHONE ?? a.key;
          const chosen = Object.entries(a.fields).every(
            ([kind, v]) => current[kind as CheckoutFieldKind]?.trim() === v,
          );
          return (
            <li
              key={a.key}
              className={cn(
                "flex min-w-0 items-center rounded-[14px] bg-surface pe-1.5 shadow-[inset_0_0_0_1px_var(--card-edge)]",
                chosen && "shadow-[inset_0_0_0_1.5px_var(--accent-solid)]",
              )}
            >
              <button
                type="button"
                aria-pressed={chosen}
                onClick={() => onPick(a)}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] px-3 py-2 text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring [&>svg]:size-[18px] [&>svg]:flex-none [&>svg]:text-accent-text"
              >
                {chosen ? <CheckIcon aria-hidden /> : <UserRoundIcon aria-hidden />}
                <span className="flex min-w-0 flex-col">
                  {a.playerName ? (
                    <bdi dir="auto" className="truncate text-[14px] leading-5 font-bold text-fg-strong">
                      {a.playerName}
                    </bdi>
                  ) : null}
                  <span className="truncate text-[13px] leading-5 text-fg-body tabular-nums">
                    <bdi dir="ltr">
                      {main}
                      {a.fields.SERVER_ID ? ` (${a.fields.SERVER_ID})` : ""}
                    </bdi>
                  </span>
                </span>
              </button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("remove", { id: main })}
                disabled={remove.isPending}
                onClick={() => remove.mutate(a.key)}
                className="flex-none"
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
