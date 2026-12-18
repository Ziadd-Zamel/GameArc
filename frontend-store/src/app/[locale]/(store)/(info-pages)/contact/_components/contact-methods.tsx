import { ArrowLeft, Mail, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";

import { SocialIcon, WhatsappIcon } from "@/components/features/layout/brand-icons";
import type { StoreContact } from "@/lib/store-contact";

import ContactForm from "./contact-form";

/*
 * The contact page's top: one card per way to reach us (WhatsApp, email, and the phone once set): a brand-coloured
 * icon, the channel and a line, the number or address on its own, and a clear action button. Then the
 * social links, then the contact form. All from storeContact (the dashboard settings, or the store fallbacks).
 */
const BRAND: Partial<Record<string, string>> = {
  facebook: "bg-[#1877f2]",
  instagram: "bg-[linear-gradient(45deg,#f9a03f_0%,#e1306c_45%,#c13584_70%,#833ab4_100%)]",
};

export default async function ContactMethods({ contact }: { contact: StoreContact }) {
  const t = await getTranslations("Store.page");
  const tf = await getTranslations("Store.footer");

  const cards = [
    contact.whatsapp
      ? {
          key: "wa",
          href: contact.whatsapp.href,
          external: true,
          title: tf("whatsapp"),
          value: contact.whatsapp.shown,
          hint: t("whatsappHint"),
          cta: t("startChat"),
          icon: <WhatsappIcon className="size-6" />,
          disc: "bg-[#25d366] text-white shadow-[0_10px_24px_-12px_rgb(37_211_102/0.9)]",
          glow: "bg-[radial-gradient(110%_80%_at_100%_0%,rgb(37_211_102/0.14),transparent_60%)]",
          button: "bg-[#25d366] text-white hover:bg-[#1fbe5b]",
        }
      : null,
    contact.email
      ? {
          key: "email",
          href: contact.email.href,
          external: false,
          title: tf("email"),
          value: contact.email.shown,
          hint: t("emailHint"),
          cta: t("sendMail"),
          icon: <Mail className="size-6" />,
          disc: "bg-navy text-white shadow-[0_10px_24px_-12px_rgb(11_31_61/0.8)] dark:bg-white dark:text-navy",
          glow: "bg-[radial-gradient(110%_80%_at_100%_0%,rgb(46_111_214/0.12),transparent_60%)]",
          button: "bg-navy text-white hover:bg-deep-blue dark:bg-white dark:text-navy",
        }
      : null,
    contact.phone
      ? {
          key: "phone",
          href: contact.phone.href,
          external: false,
          title: tf("callUs"),
          value: contact.phone.shown,
          hint: t("callHint"),
          cta: t("callNow"),
          icon: <Phone className="size-6" />,
          disc: "bg-lime text-navy shadow-[0_10px_24px_-12px_rgb(184_230_62/0.9)]",
          glow: "bg-[radial-gradient(110%_80%_at_100%_0%,rgb(184_230_62/0.16),transparent_60%)]",
          button: "bg-lime text-navy hover:bg-[#a8d930]",
        }
      : null,
  ].filter((c) => c !== null);
  // WhatsApp already has its card here, so the social row lists the other networks only
  const social = contact.social.filter((s) => s.key !== "whatsapp");

  return (
    <div className="flex flex-col gap-6">
      {cards.length ? (
        <section aria-label={t("contactWays")}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {cards.map((c) => (
              <li
                key={c.key}
                className={cn(
                  "flex flex-col gap-5 rounded-[24px] bg-surface p-5 ring-1 ring-line-subtle dark:bg-raised",
                  c.glow,
                )}
              >
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-13 flex-none items-center justify-center rounded-[18px]",
                      c.disc,
                    )}
                  >
                    {c.icon}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1 pt-0.5">
                    <h2 className="text-[17px] font-bold text-fg-strong">{c.title}</h2>
                    <p className="text-[13px] leading-5 text-fg-muted">{c.hint}</p>
                  </div>
                </div>
                <p
                  dir="ltr"
                  className="truncate rounded-[14px] bg-field-panel px-4 py-3 text-start text-[16px] font-bold tracking-wide text-fg-strong"
                >
                  {c.value}
                </p>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={cn(
                    "inline-flex h-11 items-center justify-center gap-2 rounded-full text-[15px] font-bold no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2",
                    c.button,
                  )}
                >
                  {c.cta}
                  <ArrowLeft aria-hidden className="size-4 ltr:rotate-180" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {social.length ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="me-1 text-[13px] font-bold text-fg-muted">{t("follow")}</span>
          {social.map((s) => {
            const hasIcon = s.key === "facebook" || s.key === "instagram" || s.key === "whatsapp";
            return (
              <a
                key={s.key}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className={cn(
                  "inline-flex h-10 items-center justify-center rounded-full no-underline outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2",
                  hasIcon
                    ? cn("w-10 text-white", BRAND[s.key])
                    : "bg-surface px-4 text-[13px] font-bold text-fg-strong ring-1 ring-line-subtle dark:bg-raised",
                )}
              >
                {hasIcon ? <SocialIcon name={s.key} className="size-[18px]" /> : s.label}
              </a>
            );
          })}
        </div>
      ) : null}

      <ContactForm
        whatsapp={contact.whatsapp?.shown ?? null}
        email={contact.email ? contact.email.href.replace(/^mailto:/, "") : null}
      />
    </div>
  );
}
