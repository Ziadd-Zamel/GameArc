import * as React from "react";
import { cn } from "cn";

/*
 * GameArc skeleton: the shadcn/ui Skeleton with the old kit's soft shimmer. A placeholder the same size
 * as what it stands in for; hidden from screen readers. Wrap a loading region in Loading so it is
 * announced once. Ready-made shapes: SkeletonText (lines), image 16:9 (shape="image"), circle, and
 * SkeletonCard / SkeletonList for the common layouts.
 */
function Skeleton({
  className,
  shape,
  ...props
}: React.ComponentProps<"span"> & { shape?: "image" | "circle" }) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "block animate-shimmer rounded-[8px] bg-[linear-gradient(90deg,var(--bg-skeleton)_0%,var(--bg-skeleton-shine)_40%,var(--bg-skeleton)_80%)] bg-size-[300%_100%] motion-reduce:animate-none",
        shape === "image" && "aspect-video w-full rounded-[16px]",
        shape === "circle" && "rounded-full",
        className,
      )}
      {...props}
    />
  );
}

function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("flex flex-col gap-2.5", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-3", i === lines - 1 && lines > 1 && "w-3/5")} />
      ))}
    </span>
  );
}

/** Announces that a region is loading; the shapes inside stay hidden from screen readers. */
function Loading({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex flex-col gap-4 rounded-[18px] bg-surface p-5 shadow-[inset_0_0_0_1px_var(--card-edge)]",
        className,
      )}
    >
      <Skeleton shape="image" />
      <Skeleton className="h-4 w-[70%]" />
      <SkeletonText lines={2} />
      <Skeleton className="h-10 w-[120px] rounded-full" />
    </div>
  );
}

function SkeletonList({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <ul
      aria-hidden
      className={cn("rounded-[18px] bg-surface shadow-[inset_0_0_0_1px_var(--card-edge)]", className)}
    >
      {Array.from({ length: rows }, (_, i) => (
        <li
          key={i}
          className="flex min-h-16 items-center gap-3.5 px-4 py-3 not-first:border-t not-first:border-line-subtle"
        >
          <Skeleton shape="circle" className="size-10 flex-none" />
          <span className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-[55%]" />
            <Skeleton className="h-2.5 w-[35%]" />
          </span>
          <Skeleton className="h-3 w-14" />
        </li>
      ))}
    </ul>
  );
}

export { Loading, Skeleton, SkeletonCard, SkeletonList, SkeletonText };
