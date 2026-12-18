import * as React from "react";
import { cn } from "cn";

/*
 * GameArc key/value list (from the old kit): label at the start, value at the end, rows split by dashed
 * hairlines (order details, receipts). The `total` row has a solid line above and a larger bold value.
 */
function KeyValue({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl data-slot="key-value" className={cn("flex flex-col", className)} {...props} />;
}

function KeyValueRow({
  label,
  total,
  className,
  children,
}: {
  label: React.ReactNode;
  total?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4 py-[11px]",
        total
          ? "relative -mt-px border-t border-line-subtle pt-3.5"
          : "border-b border-dashed border-[#dde3ea] last:border-b-0 dark:border-line-subtle",
        className,
      )}
    >
      <dt className={cn("text-[14px] text-fg-muted", total && "font-bold text-fg-strong")}>{label}</dt>
      <dd
        className={cn("text-end text-[15px] font-semibold text-fg-strong", total && "text-[17px] font-bold")}
      >
        {children}
      </dd>
    </div>
  );
}

export { KeyValue, KeyValueRow };
