"use client";

import { ChevronLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Rail } from "@/components/features/catalogue/rail";
import { OrderThumb } from "@/components/features/order/order-thumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyOrders } from "@/hooks/use-orders";
import { useShopper } from "@/hooks/use-session";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

/*
 * "Top up again": the games a signed-in customer topped up before, the latest first, each with the pack they took.
 * The game's page then offers their saved player ID. Nothing for guests or before a first delivered top-up.
 */
const MOST = 6;

const Waiting = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("container-page w-full pt-7 lg:pt-10", className)}>
    <Skeleton className="mb-4 h-7 w-40 rounded-[8px]" />
    <Skeleton className="h-[88px] w-full rounded-[18px] sm:w-[300px]" />
  </div>
);

function Again() {
  const t = useTranslations("Store.topupsPage");
  const orders = useMyOrders({ status: "COMPLETED", limit: 50 });
  if (orders.isPending) return <Waiting />;

  const seen = new Set<string>();
  const last = (orders.data?.data ?? [])
    .filter((o) => {
      if (o.kind !== "TOPUP" || !o.productSlug || seen.has(o.productSlug)) return false;
      seen.add(o.productSlug);
      return true;
    })
    .slice(0, MOST);
  if (!last.length) return null;

  return (
    <section className="container-page flex w-full flex-col gap-2 pt-7 pb-5 lg:gap-3 lg:pt-10 lg:pb-8">
      <Rail label={t("again")} heading={{ title: t("again") }} itemClassName="w-[78%] sm:w-[300px]">
        {last.map((o) => (
          <Link
            key={o.id}
            href={productPath(o.kind, o.productSlug!)}
            className="flex h-[88px] items-center gap-3 rounded-[18px] bg-surface p-3 text-fg-strong no-underline shadow-[inset_0_0_0_1px_var(--border-subtle)] outline-none transition-[box-shadow] hover:shadow-[inset_0_0_0_1.5px_var(--border-control)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus-ring"
          >
            {o.productImageUrl ? <OrderThumb src={o.productImageUrl} /> : null}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[15px] font-bold">{o.productName}</span>
              <span className="truncate text-[13px] text-fg-muted">{o.packageName}</span>
            </span>
            <span className="inline-grid size-8 flex-none place-items-center rounded-full bg-lime text-navy">
              <ChevronLeftIcon aria-hidden className="size-4 ltr:rotate-180" />
            </span>
          </Link>
        ))}
      </Rail>
    </section>
  );
}

export default function TopupAgain() {
  const user = useShopper();
  if (user === undefined) return <Waiting className="hidden signed-in:block" />;
  return user ? <Again /> : null;
}
