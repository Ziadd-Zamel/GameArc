import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "Metadata" });
  return { title: { absolute: t("notFoundTitle") } };
}

// Sends unknown paths under a locale to (store)/not-found.tsx, inside the store layout
export default function CatchAll() {
  notFound();
}
