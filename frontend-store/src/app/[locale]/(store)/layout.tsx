import type { ReactNode } from "react";
import Footer from "@/components/features/layout/footer";
import Header from "@/components/features/layout/header";
import SiteJsonLd from "./_components/site-json-ld";

/* Store pages: the store-wide structured data, the header, the page, the footer. */
export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteJsonLd />
      <Header />
      <main className="flex flex-1 flex-col overflow-hidden">{children}</main>
      <Footer />
    </>
  );
}
