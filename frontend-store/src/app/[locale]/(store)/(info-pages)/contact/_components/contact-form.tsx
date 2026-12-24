"use client";

import * as React from "react";
import { AlertCircle, Mail } from "lucide-react";
import { useTranslations } from "next-intl";

import { WhatsappIcon } from "@/components/features/layout/brand-icons";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel, FieldOptional } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { whatsappHref } from "@/lib/store-contact";

/*
 * The contact form. The store has no endpoint that receives messages, so the form hands the message over instead:
 *  - "Send on WhatsApp" opens a chat with the store's number with the message already typed;
 *  - "Send by email" opens the customer's mail app with the subject and message filled in.
 * Name and message are required; the order number is optional. Nothing is sent from the site itself.
 */
type Errors = { name?: boolean; message?: boolean };

export default function ContactForm({ whatsapp, email }: { whatsapp: string | null; email: string | null }) {
  const t = useTranslations("Store.page.form");
  const [errors, setErrors] = React.useState<Errors>({});
  const formRef = React.useRef<HTMLFormElement>(null);

  const read = () => {
    const data = new FormData(formRef.current ?? undefined);
    const name = String(data.get("name") ?? "").trim();
    const order = String(data.get("order") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const next: Errors = { name: !name, message: !message };
    setErrors(next);
    if (next.name || next.message) {
      formRef.current?.querySelector<HTMLElement>(next.name ? "#contact-name" : "#contact-message")?.focus();
      return null;
    }
    const lines = [`${t("name")}: ${name}`, order ? `${t("order")}: ${order}` : null, "", message].filter(
      (l) => l !== null,
    );
    return lines.join("\n");
  };

  const sendWhatsapp = () => {
    const text = read();
    if (text && whatsapp) window.open(whatsappHref(whatsapp, text), "_blank", "noopener,noreferrer");
  };
  const sendEmail = () => {
    const text = read();
    if (text && email)
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(t("subject"))}&body=${encodeURIComponent(text)}`;
  };

  return (
    <section
      aria-labelledby="contact-form-title"
      className="flex flex-col gap-5 rounded-[20px] bg-field-panel p-5 sm:p-6 dark:bg-raised"
    >
      <div className="flex flex-col gap-1">
        <h2 id="contact-form-title" className="text-[20px] font-bold text-fg-strong">
          {t("title")}
        </h2>
        <p className="text-[14px] leading-6 text-fg-muted">{t("hint")}</p>
      </div>

      <form
        ref={formRef}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (whatsapp) sendWhatsapp();
          else sendEmail();
        }}
        className="flex flex-col gap-5"
      >
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="contact-name">{t("name")}</FieldLabel>
            <Input
              id="contact-name"
              name="name"
              autoComplete="name"
              aria-invalid={errors.name || undefined}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              onInput={() => errors.name && setErrors((e) => ({ ...e, name: false }))}
            />
            {errors.name ? (
              <FieldError id="contact-name-error">
                <AlertCircle aria-hidden />
                <span>{t("required")}</span>
              </FieldError>
            ) : null}
          </Field>
          <Field>
            <FieldLabel htmlFor="contact-order">
              {t("order")}
              <FieldOptional>{t("optional")}</FieldOptional>
            </FieldLabel>
            <Input id="contact-order" name="order" dir="ltr" inputMode="text" autoComplete="off" />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="contact-message">{t("message")}</FieldLabel>
            <Textarea
              id="contact-message"
              name="message"
              rows={5}
              placeholder={t("messagePlaceholder")}
              aria-invalid={errors.message || undefined}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
              onInput={() => errors.message && setErrors((e) => ({ ...e, message: false }))}
            />
            {errors.message ? (
              <FieldError id="contact-message-error">
                <AlertCircle aria-hidden />
                <span>{t("required")}</span>
              </FieldError>
            ) : null}
          </Field>
        </FieldGroup>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          {whatsapp ? (
            <Button type="submit" size="lg" className="sm:flex-none">
              <WhatsappIcon className="size-5" />
              {t("sendWhatsapp")}
            </Button>
          ) : null}
          {email ? (
            <Button
              type={whatsapp ? "button" : "submit"}
              variant="outline"
              size="lg"
              onClick={whatsapp ? sendEmail : undefined}
            >
              <Mail aria-hidden />
              {t("sendEmail")}
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
