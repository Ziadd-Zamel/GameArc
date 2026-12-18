"use client";

import * as React from "react";
import { cn } from "cn";
import { UserIcon } from "lucide-react";
import { Avatar as AvatarPrimitive } from "radix-ui";

/*
 * GameArc avatar: the shadcn/ui Avatar restyled to the old kit. Image when it loads, initials otherwise,
 * a person icon when there are no initials either. Sizes xs 24, sm 32, md 40, lg 48, xl 64.
 * Tones: default soft blue, lime, teal. A status dot (online, away, offline) sits at the end corner and
 * belongs in the accessible name. AvatarGroup overlaps them; AvatarGroupCount shows "+N".
 */
type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const sizes: Record<AvatarSize, string> = {
  xs: "size-6 text-[9px]",
  sm: "size-8 text-[12px]",
  md: "size-10 text-[15px]",
  lg: "size-12 text-[18px]",
  xl: "size-16 text-[24px]",
};

function Avatar({
  className,
  size = "md",
  tone,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & { size?: AvatarSize; tone?: "lime" | "teal" }) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      data-tone={tone}
      className={cn(
        "group/avatar relative inline-grid flex-none place-items-center rounded-full bg-avatar leading-none font-bold text-fg-strong select-none",
        "data-[tone=lime]:bg-lime-subtle data-[tone=lime]:text-lime-text data-[tone=teal]:bg-success-subtle data-[tone=teal]:text-success-text",
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("size-full rounded-full object-cover", className)}
      {...props}
    />
  );
}

/** Initials when given; otherwise a person icon. */
function AvatarFallback({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("grid size-full place-items-center rounded-full", className)}
      {...props}
    >
      {children ?? (
        <UserIcon aria-hidden className="size-[55%] stroke-[1.75] text-[#5a6780] dark:text-fg-muted" />
      )}
    </AvatarPrimitive.Fallback>
  );
}

/** Presence dot at the end corner. Put the status in the avatar's accessible name too. */
function AvatarBadge({
  status = "offline",
  className,
  ...props
}: React.ComponentProps<"span"> & { status?: "online" | "away" | "offline" }) {
  return (
    <span
      data-slot="avatar-badge"
      data-status={status}
      aria-hidden
      className={cn(
        "absolute end-0 bottom-0 size-[max(10px,26%)] rounded-full bg-fg-disabled shadow-[0_0_0_2px_var(--bg-surface)] data-[status=away]:bg-warning data-[status=online]:bg-teal",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "inline-flex items-center *:shadow-[0_0_0_2px_var(--bg-surface)] [&>*+*]:-ms-2.5",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroupCount({
  className,
  size = "md",
  ...props
}: React.ComponentProps<"span"> & { size?: AvatarSize }) {
  return (
    <span
      data-slot="avatar-group-count"
      className={cn(
        "inline-grid flex-none place-items-center rounded-full bg-control-disabled font-bold text-fg-body tabular-nums",
        sizes[size],
        "text-[13px]",
        className,
      )}
      {...props}
    />
  );
}

/** Presence in words, where a dot alone would be too little. */
function Presence({
  status,
  children,
  className,
}: {
  status: "online" | "away" | "offline";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      data-status={status}
      className={cn(
        "group/presence inline-flex items-center gap-2 text-[14px] font-semibold text-fg-strong",
        className,
      )}
    >
      <i
        aria-hidden
        className="size-2.5 rounded-full bg-fg-disabled group-data-[status=away]/presence:bg-warning group-data-[status=online]/presence:bg-teal"
      />
      {children}
    </span>
  );
}

export { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage, Presence };
