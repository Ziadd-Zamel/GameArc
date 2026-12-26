import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { getStoreProduct } from "@/lib/api/product.api";
import SessionBoundary from "@/components/features/auth/session-boundary";
import { getPublicSettings } from "@/lib/api/settings.api";
import catchError from "@/lib/utils/catch-error";
import { isRedirect } from "@/lib/utils/is-redirect";

import { toProductView } from "../products/[slug]/_components/to-product-view";
import CheckoutView from "./_components/checkout-view";

// Made on every visit: it reads the request (see generateStaticParams in the [locale] layout)
export const dynamic = "force-dynamic";

/*
 * /checkout?product=:slug: pay for what was chosen on a product page. The product (with today's prices) comes from the
 * API here; the package, quantity and account fields come from the browser's saved choice (lib/purchase/draft), read by
 * CheckoutView. Signed in: review and pay (POST /orders, then Cashly). Signed out: create an account (emailed code) or
 * log in right here, then pay. Never indexed.
 */
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ product?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Store.checkout" });
  return { title: { absolute: t("metaTitle") }, robots: { index: false, follow: false } };
}

export default async function CheckoutPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const slug = (await searchParams).product;

  // The product and the store's switches (an unknown or moved product shows the empty state)
  const [[data], [settings]] = await Promise.all([
    slug ? catchError(() => getStoreProduct(slug)) : Promise.resolve([null, null] as const),
    catchError(() => getPublicSettings()),
  ]);
  const view = data && !isRedirect(data) ? toProductView(data.product, locale) : null;

  return (
    <SessionBoundary>
      <CheckoutView
        view={view}
        ordersEnabled={settings?.ordersEnabled ?? true}
        paymentMethods={settings?.paymentMethods ?? []}
      />
    </SessionBoundary>
  );
}
