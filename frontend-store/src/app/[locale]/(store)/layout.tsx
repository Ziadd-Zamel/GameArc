import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import BottomNav from "@/components/features/layout/bottom-nav";
import Footer from "@/components/features/layout/footer";
import Header from "@/components/features/layout/header";
import ResumeOrder from "@/components/features/order/resume-order";
import Tracker from "@/components/features/tracking/tracker";
import { hasSteamGames } from "@/lib/api/product.api";
import { getStorePixels } from "@/lib/tracking/server";
import SiteJsonLd from "./_components/site-json-ld";

/* Store pages: the store-wide structured data, the header, the way back to an unfinished order, the page, the footer, and on phones the bottom tab bar. */
export default async function StoreLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // The locale from the address, so the header and footer never read the request for it
  setRequestLocale((await params).locale);
  const [pixels, games] = await Promise.all([getStorePixels(), hasSteamGames()]);
  return (
    <>
      <SiteJsonLd />
      <Header games={games} />
      <ResumeOrder />
      {/* clip, not hidden: hidden would make main a scroll box and stop sticky parts (the product summary) following the page */}
      <main className="flex flex-1 flex-col overflow-x-clip">{children}</main>
      <Footer games={games} />
      <BottomNav games={games} />
      <Tracker pixels={pixels} />
    </>
  );
}
