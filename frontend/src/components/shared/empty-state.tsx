import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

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
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-weaker bg-surface-raised px-6 py-16 text-center",
        className,
      )}
    >
      <span className="flex-center size-14 rounded-2xl bg-brand-primary-weakest text-brand-primary">
        <Icon className="size-7" />
      </span>
      <h2 className="text-lg font-bold text-strong">{title}</h2>
      {description ? <p className="max-w-md text-sm text-weaker">{description}</p> : null}
      {action}
    </div>
  );
}
