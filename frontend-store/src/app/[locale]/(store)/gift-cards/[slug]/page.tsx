import ProductPage, { productMetadata, type ProductParams } from "@/components/features/product/product-page";

export const generateMetadata = productMetadata;

/** /gift-cards/:slug */
export default function Page({ params }: ProductParams) {
  return <ProductPage kind="GIFT_CARD" params={params} />;
}
