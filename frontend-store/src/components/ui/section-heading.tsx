import * as React from "react";
import { cn } from "cn";

/*
 * GameArc section heading (from the old kit): an optional small royal kicker, the title in the heading
 * font, an optional one-line subtitle, and an optional action (a "See all" link) at the end, aligned to
 * the bottom. Use `as` for the right heading level.
 */
function SectionHeading({
  title,
  kicker,
  subtitle,
  action,
  as: As = "h2",
  id,
  className,
}: {
  title: React.ReactNode;
  kicker?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
}) {
  return (
    <div
      data-slot="section-heading"
      className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-2", className)}
    >
      <div className="flex min-w-0 flex-col gap-1">
        {kicker ? <p className="text-[13px] font-bold text-accent-text">{kicker}</p> : null}
        <As
          id={id}
          className="font-heading text-[clamp(21px,2.2vw,25px)] leading-[1.3] font-semibold text-fg-strong"
        >
          {title}
        </As>
        {subtitle ? <p className="text-[15px] leading-[1.6] text-fg-muted">{subtitle}</p> : null}
      </div>
      {action ? <div className="flex-none">{action}</div> : null}
    </div>
  );
}

export { SectionHeading };
