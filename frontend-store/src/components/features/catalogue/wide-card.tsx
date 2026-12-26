import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Price, PriceUnavailable } from "@/components/features/catalogue/price";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

/** A game as its wide artwork, with its cover, name and price. The whole card is one link */
export default function WideCard({ product }: { product: StoreProductCard }) {
  const t = useTranslations("Store");
  const wide = product.wideImageUrl ?? product.imageUrl;
  return (
    <Link
      href={productPath(product.kind, product.slug)}
      className="group/game relative flex h-full flex-col overflow-hidden rounded-[20px] bg-surface text-fg-strong no-underline shadow-[inset_0_0_0_1px_var(--border-subtle)] outline-none transition-[translate,box-shadow] duration-(--duration-base) ease-out hover:-translate-y-1 hover:shadow-[0_22px_40px_-20px_rgb(0_0_0/0.9)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-focus-ring motion-reduce:transition-none"
    >
      <span className="relative block aspect-[2/1] overflow-hidden bg-navy">
        {wide ? (
          <Image
            src={wide}
            alt=""
            fill
            sizes="(min-width: 1024px) 640px, (min-width: 640px) 80vw, 150vw"
            className="object-cover transition-[scale] duration-500 group-hover/game:scale-[1.04] motion-reduce:transition-none"
          />
        ) : null}
        <span
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg-surface),transparent_55%)]"
        />
      </span>
      <span className="relative flex flex-1 items-end gap-3 px-3.5 pb-3.5">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt=""
            width={64}
            height={product.kind === "STEAM_GAME" ? 96 : 64}
            sizes="64px"
            className={cn(
              "w-16 flex-none rounded-[10px] object-cover shadow-[0_8px_18px_-6px_rgb(0_0_0/0.9)]",
              product.kind === "STEAM_GAME" ? "-mt-10 h-24" : "-mt-6 h-16",
            )}
          />
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col gap-1 self-end">
          <span dir="auto" className="line-clamp-2 text-start text-[16px] leading-snug font-bold">
            {product.name}
          </span>
          {product.fromPrice === null ? (
            <PriceUnavailable label={t("outOfStock")} />
          ) : (
            <Price
              amount={Number(product.fromPrice)}
              was={product.compareAtPrice ? Number(product.compareAtPrice) : null}
              from
              discount="percent"
            />
          )}
        </span>
      </span>
    </Link>
  );
}
