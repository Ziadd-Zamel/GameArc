import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import OrderView from "./_components/order-view";

/* /orders/:id: one of my orders (Cashly returns here after paying). Read in the browser, for the signed-in owner only. Never indexed. */
type Props = { params: Promise<{ locale: string; id: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata: Metadata = { title: { absolute: "GameArc" }, robots: { index: false, follow: false } };

export default async function OrderPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!UUID.test(id)) notFound();
  return <OrderView id={id} />;
}
