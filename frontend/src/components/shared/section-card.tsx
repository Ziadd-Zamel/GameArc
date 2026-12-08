import type * as React from "react";
import { cn } from "@/lib/utils/cn";

type SectionCardProps = {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

export function SectionCard({ title, children, className }: SectionCardProps) {
  return (
    <div
      className={cn(
        "flex h-fit w-full flex-col gap-3 rounded-2xl bg-surface-raised p-4",
        title ? "pt-5" : null,
        className,
      )}
    >
      {title ? (
        <div className="flex h-fit w-full flex-row items-center gap-2 rounded-2xl bg-surface-neutral p-3">
          <h2 className="w-full text-start text-base font-semibold text-strong">
            {title}
          </h2>
        </div>
      ) : null}
      <div className="h-fit min-h-0 w-full">{children}</div>
    </div>
  );
}
