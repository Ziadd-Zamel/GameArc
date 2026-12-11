import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import EmptyIllustration from "./empty-illustration";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl bg-surface-raised px-6 py-14 text-center",
        className,
      )}
    >
      <EmptyIllustration icon={<Icon />} className="mb-5" />
      <h2 className="text-lg font-semibold text-strong">{title}</h2>
      {description ? (
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-weaker">
          {description}
        </p>
      ) : null}
      {action ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {action}
        </div>
      ) : null}
    </div>
  );
}
