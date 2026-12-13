import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isStorePageKey } from "@/lib/schemas/store-page.schema";
import StorePagePage from "./_components/store-page-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ key: string }>;
}): Promise<Metadata> {
  const [t, { key }] = await Promise.all([
    getTranslations("StorePages"),
    params,
  ]);
  return { title: isStorePageKey(key) ? t(`page.${key}`) : t("title") };
}

/** One store text page (about, terms, privacy, refund, delivery, contact) */
export default async function Page({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  // Params
  const { key } = await params;

  // Unknown page
  if (!isStorePageKey(key)) notFound();

  return <StorePagePage pageKey={key} />;
}
