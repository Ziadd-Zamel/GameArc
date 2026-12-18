/*
 * The store's ways to reach it, for the header, footer and contact page.
 * The dashboard's store settings come first; until they are filled in, these fallbacks are used.
 * Email: the address shown can differ from the one the link writes to (shown "support@", delivered to the owner).
 * Facebook and Instagram point to the sites themselves until the store pages are set here or in the dashboard.
 */
const FALLBACK = {
  whatsapp: "+201204143067",
  email: { shown: "support@gamearck.com", address: "ziadzamel@gamearck.com" },
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
};

export type SocialKey = keyof PublicSettings["social"] | "whatsapp";
export type SocialLink = { key: SocialKey; label: string; href: string };
export type StoreContact = {
  whatsapp: { shown: string; href: string } | null;
  phone: { shown: string; href: string } | null;
  email: { shown: string; href: string } | null;
  social: SocialLink[];
};

const SOCIAL_LABELS: Record<keyof PublicSettings["social"], string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
  telegram: "Telegram",
  discord: "Discord",
};

/** wa.me link, with an optional message already typed in */
export const whatsappHref = (number: string, text?: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export function storeContact(settings: PublicSettings | null): StoreContact {
  const wa = settings?.whatsapp || FALLBACK.whatsapp;
  const email = settings?.supportEmail
    ? { shown: settings.supportEmail, address: settings.supportEmail }
    : FALLBACK.email;
  const phone = settings?.supportPhone;

  const links: Record<keyof PublicSettings["social"], string | null> = {
    ...(settings?.social ?? {
      facebook: null,
      instagram: null,
      tiktok: null,
      x: null,
      youtube: null,
      telegram: null,
      discord: null,
    }),
  };
  links.facebook ||= FALLBACK.facebook;
  links.instagram ||= FALLBACK.instagram;

  const social: SocialLink[] = (Object.keys(SOCIAL_LABELS) as (keyof PublicSettings["social"])[]).flatMap(
    (k) => (links[k] ? [{ key: k, label: SOCIAL_LABELS[k], href: links[k] as string }] : []),
  );
  // WhatsApp sits with the social links too (after Facebook and Instagram)
  const at = social.filter((s) => s.key === "facebook" || s.key === "instagram").length;
  if (wa) social.splice(at, 0, { key: "whatsapp", label: "WhatsApp", href: whatsappHref(wa) });

  return {
    whatsapp: wa ? { shown: wa, href: whatsappHref(wa) } : null,
    phone: phone ? { shown: phone, href: `tel:${phone.replace(/\s/g, "")}` } : null,
    email: email ? { shown: email.shown, href: `mailto:${email.address}` } : null,
    social,
  };
}
