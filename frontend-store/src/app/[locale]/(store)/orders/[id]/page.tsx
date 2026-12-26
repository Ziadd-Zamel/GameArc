import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import SessionBoundary from "@/components/features/auth/session-boundary";
import { getPublicSettings } from "@/lib/api/settings.api";
import { storeContact } from "@/lib/store-contact";

import OrderView from "./_components/order-view";

/* /orders/:id: one of my orders (the payment page returns here). Read in the browser, for the signed-in owner only. Never indexed. */
type Props = { params: Promise<{ locale: string; id: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Store.order" });
  return { title: { absolute: `${t("myOrders")} · GameArc` }, robots: { index: false, follow: false } };
}

export default async function OrderPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!UUID.test(id)) notFound();
  const settings = await getPublicSettings();
  const whatsapp = storeContact(settings.ok ? settings.data : null).whatsapp?.shown ?? null;
  return (
    <SessionBoundary>
      <OrderView
        id={id}
        whatsapp={whatsapp}
        paymentMethods={(settings.ok && settings.data.paymentMethods) || []}
      />
    </SessionBoundary>
  );
}
