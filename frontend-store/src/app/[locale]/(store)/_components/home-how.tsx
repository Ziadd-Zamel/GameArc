import Image from "next/image";
import { ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";

import { ArtBackdrop } from "@/components/features/catalogue/product-art";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";

/*
 * Home: how each of the three things we sell reaches the customer. One panel each, painted with the blurred art of a
 * product of that kind (as on the product card) with its picture on it, and its own three steps: the last one, in lime,
 * is how it arrives. A kind with nothing on Home has no panel. The steps restate what the product pages say.
 *  - Three panels side by side from lg; on phones one under another, the picture beside the steps.
 *  - A step is a few words, so it stays on one line on a 320px phone.
 */
const KINDS = [
  { key: "topups", href: "/top-ups", picture: "aspect-square rotate-6", width: 400, height: 400 },
  { key: "giftCards", href: "/gift-cards", picture: "aspect-[5/7] -rotate-6", width: 400, height: 560 },
  { key: "steam", href: "/gift-games", picture: "aspect-[2/3] rotate-3", width: 400, height: 600 },
] as const;
const STEPS = ["one", "two", "three"] as const;

export default async function HomeHow({
  topup,
  giftCard,
  game,
}: {
  /** The product whose art paints each panel */
  topup?: StoreProductCard;
  giftCard?: StoreProductCard;
  game?: StoreProductCard;
}) {
  // Translation
  const t = await getTranslations("Store.home.how");

  // Variables
  const products = { topups: topup, giftCards: giftCard, steam: game };
  const panels = KINDS.flatMap((k) => {
    const src = products[k.key]?.imageUrl;
    return src ? [{ ...k, src }] : [];
  });
  if (!panels.length) return null;

  return (
    <section aria-labelledby="home-how" className="w-full render-later max-sm:after-load">
      <div className="container-page flex flex-col gap-4 py-7 lg:gap-6 lg:py-10">
        <SectionHeading id="home-how" title={t("title")} subtitle={t("subtitle")} />
        <ul className="grid gap-3 lg:grid-cols-3 lg:gap-5">
          {panels.map((p) => (
            <li
              key={p.key}
              className="group/art dark relative isolate flex gap-4 overflow-hidden rounded-[22px] bg-navy p-4 max-[359px]:gap-3 max-[359px]:p-3 text-white sm:p-5 lg:rounded-[28px] lg:flex-col lg:gap-6 lg:p-6"
            >
              <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
                <ArtBackdrop
                  art={{ src: p.src, alt: "", width: p.width, height: p.height }}
                  className="rotate-20 blur-[14px] saturate-[1.8]"
                />
                {/* Dark under the steps, lighter behind the picture */}
                <span className="absolute inset-0 z-[1] bg-[rgb(6_14_30/0.7)] lg:bg-transparent lg:bg-[linear-gradient(to_bottom,rgb(6_14_30/0.38),rgb(6_14_30/0.76)_58%)]" />
              </div>

              <div className="flex w-[84px] flex-none max-[359px]:w-[62px] items-center justify-center sm:w-[120px] lg:h-[200px] lg:w-full">
                <Image
                  src={p.src}
                  alt=""
                  width={p.width}
                  height={p.height}
                  sizes="160px"
                  className={cn(
                    "h-auto w-full rounded-[12px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.28),0_20px_30px_-8px_rgb(0_0_0/0.85)] transition-[rotate] duration-300 group-hover/art:rotate-0 motion-reduce:transition-none lg:h-full lg:w-auto lg:rounded-[14px]",
                    p.picture,
                  )}
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <h3 className="font-heading text-[18px] leading-tight font-extrabold lg:text-[22px]">
                  <Link
                    href={p.href}
                    className="inline-flex items-center gap-1 text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-[22px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus-ring focus-visible:after:outline-solid lg:after:rounded-[28px]"
                  >
                    {t(`${p.key}.title`)}
                    <ChevronLeftIcon aria-hidden className="size-5 stroke-[2.5] ltr:rotate-180" />
                  </Link>
                </h3>
                <ol className="flex flex-col gap-2.5 lg:gap-3">
                  {STEPS.map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-6 flex-none place-items-center rounded-full font-heading text-[13px] leading-none font-extrabold lg:size-7 lg:text-[15px]",
                          i === 2 ? "bg-lime text-navy" : "bg-white/16 text-white",
                        )}
                      >
                        {i + 1}
                      </span>
                      <span
                        className={cn(
                          "min-w-0 pt-px text-[14px] leading-[1.6] max-[359px]:text-[13px] lg:text-[16px]",
                          i === 2 ? "font-bold text-lime" : "font-medium text-white",
                        )}
                      >
                        {t(`${p.key}.${step}`)}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
