"use client";

import * as React from "react";
import { StarIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { CardHeader } from "@/components/features/order/card-header";
import { StarPicker, Stars } from "@/components/features/reviews/stars";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useErrorMessage, useErrorToast, useReviewOrder } from "@/hooks";

/** A delivered order's review: the form, then what was sent and whether it shows in the store */
export function OrderReview({ order, className }: { order: MyOrder; className: string }) {
  const t = useTranslations("Store.order.review");
  const [rating, setRating] = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [asked, setAsked] = React.useState(false);
  const send = useReviewOrder(order.id);
  const { message } = useErrorMessage(send.error);
  useErrorToast(send.error, message);
  const sent = order.review;
  if (!sent && !order.canReview) return null;

  return (
    <section aria-labelledby="order-review" className={className}>
      <CardHeader
        id="order-review"
        icon={StarIcon}
        title={t(sent ? "thanks" : "title")}
        text={t(sent ? sent.status : "text")}
      />
      {sent ? (
        <div role="status" className="flex flex-col gap-2 pt-4">
          <Stars value={sent.rating} className="[&_svg]:size-6" />
          {sent.comment ? (
            <p dir="auto" className="text-[15px] leading-[1.7] break-words text-fg-body">
              {sent.comment}
            </p>
          ) : null}
        </div>
      ) : (
        <form
          className="mt-4 flex flex-col gap-3 rounded-[18px] bg-field-panel p-4"
          onSubmit={(e) => {
            e.preventDefault();
            setAsked(true);
            if (!rating || send.isPending) return;
            send.mutate({ rating, ...(comment.trim() ? { comment: comment.trim() } : {}) });
          }}
        >
          <StarPicker value={rating} onValueChange={setRating} label={t("rating")} />
          {asked && !rating ? <FieldError>{t("pick")}</FieldError> : null}
          <Textarea
            aria-label={t("comment")}
            placeholder={t("comment")}
            dir="auto"
            maxLength={500}
            className="min-h-[88px]"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <Button type="submit" variant="secondary" loading={send.isPending} className="self-start">
            {t("send")}
          </Button>
        </form>
      )}
    </section>
  );
}
