import type { Metadata } from "next";
import Image from "next/image";
import { CreditCardIcon, Gamepad2Icon, GlobeIcon, KeyRoundIcon, StoreIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cn } from "cn";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { ProductCard } from "@/components/features/catalogue/product-card";
import ReloadPage from "@/components/features/catalogue/reload-page";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { StepsLine } from "@/components/features/layout/steps-line";
import { getAllOfKind } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";

/*
 * /gift-cards: the digital cards. A banner with the store's own cards in a fan, then two groups: cards for a store or
 * platform (the "gift-cards" category) and cards for one game (any other category), then how a card is bought.
 */
type Props = { params: Promise<{ locale: string }> };

const STORES = "gift-cards";
/** Where each card of the fan stands: the middle one is in front */
const FAN = [
  "z-0 -translate-x-[132%] translate-y-[14%] -rotate-[18deg]",
  "z-10 -translate-x-[68%] translate-y-[4%] -rotate-[9deg]",
  "z-20",
  "z-10 translate-x-[68%] translate-y-[4%] rotate-[9deg]",
  "z-0 translate-x-[132%] translate-y-[14%] rotate-[18deg]",
];
/** The first products of the list, the first one in the middle */
const FAN_ORDER = [3, 1, 0, 2, 4];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.giftCardsPage" });
  return getCatalogueMetadata({
    locale,
    path: "gift-cards",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function GiftCardsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.giftCardsPage");
  const ts = await getTranslations("Store");

  // Page data. A failed refresh keeps the last good page; a build runs without the API (see the home page)
  const [products, error] = await catchError(() => getAllOfKind("GIFT_CARD"));
  if (error && process.env.NEXT_PHASE !== "phase-production-build") throw error;
  if (!products) return <ReloadPage />;

  const groups = [
    {
      key: "stores",
      icon: <StoreIcon aria-hidden />,
      items: products.filter((p) => p.category.slug === STORES),
    },
    {
      key: "games",
      icon: <Gamepad2Icon aria-hidden />,
      items: products.filter((p) => p.category.slug !== STORES),
    },
  ] as const;
  const front = groups.flatMap((g) => g.items).filter((p) => p.imageUrl);
  const fan = front.length >= FAN.length ? FAN_ORDER.map((i) => front[i]!) : [];
  const url = absoluteUrl(locale, "gift-cards");

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {products.length ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
            items: products.map((p) => ({
              name: p.name,
              url: absoluteUrl(locale, `products/${p.slug}`),
              image: p.imageUrl ?? undefined,
            })),
            breadcrumbs: [
              { name: ts("nav.home"), url: absoluteUrl(locale) },
              { name: t("title"), url },
            ],
          })}
        />
      ) : null}

      <section className="relative isolate w-full overflow-hidden bg-navy text-white">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_50%_20%,rgb(46_111_214/0.55),transparent_70%)] lg:bg-[radial-gradient(45%_110%_at_74%_50%,rgb(46_111_214/0.6),transparent_70%)] lg:rtl:bg-[radial-gradient(45%_110%_at_26%_50%,rgb(46_111_214/0.6),transparent_70%)]"
        />
        <div className="container-page flex flex-col items-center gap-7 py-8 lg:grid lg:grid-cols-2 lg:gap-10 lg:py-14">
          {fan.length ? (
            <div aria-hidden className="relative h-[176px] w-full sm:h-[230px] lg:order-last lg:h-[300px]">
              {fan.map((p, i) => (
                <span
                  key={p.id}
                  className={cn(
                    "absolute top-0 left-[calc(50%-58px)] aspect-[5/7] w-[116px] overflow-hidden rounded-[10px] shadow-[0_18px_34px_-12px_rgb(0_0_0/0.75)] sm:left-[calc(50%-76px)] sm:w-[152px] lg:left-[calc(50%-100px)] lg:w-[200px] lg:rounded-[14px]",
                    FAN[i],
                  )}
                >
                  <Image
                    src={p.imageUrl!}
                    alt=""
                    fill
                    priority={i === 2}
                    sizes="(min-width: 1024px) 200px, (min-width: 640px) 152px, 116px"
                    className="object-cover"
                  />
                </span>
              ))}
            </div>
          ) : null}
          <div className="flex flex-col gap-3 text-center lg:gap-4 lg:text-start">
            <h1 className="font-heading text-[30px] leading-[1.2] font-extrabold sm:text-[38px] lg:text-[46px]">
              {t("title")}
            </h1>
            <p className="mx-auto max-w-[30rem] text-[15px] leading-7 text-white/80 lg:mx-0 lg:text-[17px]">
              {t("subtitle")}
            </p>
          </div>
        </div>
      </section>

      {products.length ? (
        groups.map(({ key, icon, items }) =>
          items.length ? (
            <section
              key={key}
              aria-labelledby={`cards-${key}`}
              className="w-full even:bg-surface dark:even:bg-raised"
            >
              <div className="container-page flex flex-col gap-5 py-8 lg:gap-6 lg:py-12">
                <div className="flex items-center gap-3">
                  <span className="inline-grid size-11 flex-none place-items-center rounded-[14px] bg-navy text-lime dark:bg-hover [&>svg]:size-[22px]">
                    {icon}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <h2
                      id={`cards-${key}`}
                      className="font-heading text-[20px] leading-[1.3] font-bold text-fg-strong lg:text-[24px]"
                    >
                      {t(`${key}.title`)}
                    </h2>
                    <p className="text-[14px] leading-6 text-fg-muted lg:text-[15px]">{t(`${key}.text`)}</p>
                  </div>
                </div>
                <ul
                  aria-labelledby={`cards-${key}`}
                  className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-8 xl:grid-cols-5"
                >
                  {items.map((p) => (
                    <li key={p.id}>
                      <ProductCard
                        product={toCatalogueProduct(p, locale)}
                        sizes="(min-width: 1280px) 220px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null,
        )
      ) : (
        <CatalogueState
          illustration="products"
          title={ts("shop.emptyTitle")}
          description={ts("shop.emptyText")}
        />
      )}

      <section aria-labelledby="cards-how" className="w-full border-t border-line-subtle py-10 lg:py-14">
        <div className="container-page flex flex-col gap-7 lg:gap-9">
          <h2
            id="cards-how"
            className="text-center font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]"
          >
            {t("howTitle")}
          </h2>
          <StepsLine
            steps={[
              { icon: <GlobeIcon aria-hidden />, title: t("how.value.title"), text: t("how.value.text") },
              { icon: <CreditCardIcon aria-hidden />, title: t("how.pay.title"), text: t("how.pay.text") },
              { icon: <KeyRoundIcon aria-hidden />, title: t("how.code.title"), text: t("how.code.text") },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
