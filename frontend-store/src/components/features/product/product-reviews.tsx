"use client";

import { useLocale, useTranslations } from "next-intl";

import { Stars } from "@/components/features/reviews/stars";
import { Button } from "@/components/ui/button";
import { useProductReviews } from "@/hooks";

/** Approved reviews by people who bought this product here: the average, then the newest. Nothing without any */
export function ProductReviews({ slug, first }: { slug: string; first: ProductReviews }) {
  const t = useTranslations("Store.reviews");
  const locale = useLocale();
  const reviews = useProductReviews(slug, first);
  if (!first.count || !first.average) return null;
  const day = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { dateStyle: "medium" });

  return (
    <section id="reviews" aria-labelledby="reviews-h" className="mx-auto w-full max-w-[900px] scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <h2 id="reviews-h" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
          {t("title")}
        </h2>
        <p className="flex items-center gap-2 text-[14px] text-fg-muted">
          <Stars value={first.average} />
          <span aria-hidden className="font-bold text-fg-strong tabular-nums">
            {first.average}
          </span>
          {t("count", { n: first.count })}
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {reviews.data.pages
          .flatMap((p) => p.data)
          .map((r) => (
            <li key={r.id} className="flex flex-col gap-2 rounded-[16px] bg-surface p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <strong className="min-w-0 truncate text-[15px] text-fg-strong">
                  <bdi>{r.authorName ?? t("buyer")}</bdi>
                </strong>
                <Stars value={r.rating} />
              </div>
              {r.comment ? (
                <p dir="auto" className="text-[14px] leading-[1.7] break-words text-fg-body">
                  {r.comment}
                </p>
              ) : null}
              <p className="mt-auto text-[12.5px] text-fg-muted">
                {t("verified")} · <time dateTime={r.createdAt}>{day.format(new Date(r.createdAt))}</time>
              </p>
            </li>
          ))}
      </ul>
      {reviews.hasNextPage ? (
        <Button
          variant="outline"
          className="mx-auto mt-4 flex"
          loading={reviews.isFetchingNextPage}
          onClick={() => void reviews.fetchNextPage()}
        >
          {t("more")}
        </Button>
      ) : null}
    </section>
  );
}
