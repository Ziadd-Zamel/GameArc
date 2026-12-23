import { ArrowLeft, Headset, Mail, Phone } from "lucide-react";
import { cn } from "cn";

import { Link } from "@/i18n/navigation";
import type { StoreContact } from "@/lib/store-contact";

import { WhatsappIcon } from "../brand-icons";

export type FooterHelpLabels = {
  title: string;
  text: string;
  whatsapp: string;
  callUs: string;
  email: string;
  allWays: string;
};

/*
 * The support card: a lime headset badge with "Need help?" and one line, then one row per way to reach us
 * (WhatsApp, email, and the phone once set): a coloured disc, the channel name over the number or address, and an
 * arrow. "All ways to reach us" leads to the contact page. From storeContact (dashboard settings, or fallbacks).
 */
const ROW =
  "group/row flex items-center gap-3 rounded-[16px] bg-white/[0.05] p-2.5 pe-3.5 no-underline ring-1 ring-white/[0.06] outline-none transition-colors hover:bg-white/[0.09] focus-visible:ring-2 focus-visible:ring-lime";

export default function FooterHelp({ contact, labels }: { contact: StoreContact; labels: FooterHelpLabels }) {
  const rows = [
    contact.whatsapp
      ? {
          key: "wa",
          href: contact.whatsapp.href,
          external: true,
          label: labels.whatsapp,
          value: contact.whatsapp.shown,
          disc: "bg-[#25d366] text-white",
          icon: <WhatsappIcon className="size-[18px]" />,
        }
      : null,
    contact.email
      ? {
          key: "mail",
          href: contact.email.href,
          external: false,
          label: labels.email,
          value: contact.email.shown,
          disc: "bg-white text-navy",
          icon: <Mail aria-hidden className="size-[18px]" />,
        }
      : null,
    contact.phone
      ? {
          key: "tel",
          href: contact.phone.href,
          external: false,
          label: labels.callUs,
          value: contact.phone.shown,
          disc: "bg-lime text-navy",
          icon: <Phone aria-hidden className="size-[18px]" />,
        }
      : null,
  ].filter((r) => r !== null);

  return (
    <div className="flex flex-col gap-4 rounded-[24px] bg-[radial-gradient(120%_90%_at_100%_0%,rgb(184_230_62/0.14),transparent_55%),linear-gradient(rgb(255_255_255/0.04),rgb(255_255_255/0.02))] p-4 ring-1 ring-white/10 sm:p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-11 flex-none items-center justify-center rounded-[14px] bg-lime text-navy shadow-[0_8px_20px_-10px_rgb(184_230_62/0.9)]"
        >
          <Headset className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[17px] font-bold text-white">{labels.title}</p>
          <p className="text-[13px] leading-6 text-white/70">{labels.text}</p>
        </div>
      </div>

      {rows.length ? (
        <ul className="flex flex-col gap-2">
          {rows.map((r) => (
            <li key={r.key}>
              <a
                href={r.href}
                {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={ROW}
              >
                <span
                  className={cn("flex size-9 flex-none items-center justify-center rounded-full", r.disc)}
                >
                  {r.icon}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-snug">
                  <span className="text-[12px] text-white/60">{r.label}</span>
                  <span dir="ltr" className="truncate text-start text-[14px] font-bold text-white">
                    {r.value}
                  </span>
                </span>
                <ArrowLeft
                  aria-hidden
                  className="size-4 flex-none text-white/40 transition-[color,translate] group-hover/row:-translate-x-0.5 group-hover/row:text-lime ltr:rotate-180 ltr:group-hover/row:translate-x-0.5"
                />
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      <Link
        href="/contact"
        className="inline-flex items-center gap-1.5 self-start rounded-[6px] text-[13px] font-bold text-lime no-underline outline-none hover:underline focus-visible:ring-2 focus-visible:ring-lime"
      >
        {labels.allWays}
        <ArrowLeft aria-hidden className="size-3.5 ltr:rotate-180" />
      </Link>
    </div>
  );
}
