import * as React from "react";
import { UserRoundIcon } from "lucide-react";
import { cn } from "cn";

import { IconBox } from "@/components/ui/icon-box";

/** A game account that was found: its name and ID. `title` stands in when the game gives no name. */
export function AccountCard({
  name,
  title,
  id,
  texts,
  action,
  className,
}: {
  name?: string;
  title?: string;
  id: string;
  texts: { accountName: string; accountId: string };
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("flex items-center gap-3 rounded-[16px] bg-surface p-3 sm:gap-3.5 sm:p-3.5", className)}
    >
      <IconBox tone="teal">
        <UserRoundIcon />
      </IconBox>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {name ? (
          <span className="flex flex-wrap items-baseline gap-x-1.5 text-[15px] leading-6 text-fg-muted sm:text-[16px]">
            {texts.accountName}:
            <bdi dir="auto" className="min-w-0 font-bold [overflow-wrap:anywhere] text-fg-strong">
              {name}
            </bdi>
          </span>
        ) : (
          <span className="text-[15px] leading-6 font-bold text-fg-strong sm:text-[16px]">{title}</span>
        )}
        <span className="flex flex-wrap items-baseline gap-x-1.5 text-[13.5px] leading-5 text-fg-muted">
          {texts.accountId}:
          <bdi dir="ltr" className="min-w-0 font-semibold [overflow-wrap:anywhere] text-fg-body tabular-nums">
            {id}
          </bdi>
        </span>
      </div>
      {action}
    </div>
  );
}
