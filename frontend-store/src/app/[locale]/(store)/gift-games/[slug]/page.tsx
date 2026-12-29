import ProductPage, { productMetadata, type ProductParams } from "@/components/features/product/product-page";

export const generateMetadata = productMetadata;

/** /gift-games/:slug */
export default function Page({ params }: ProductParams) {
  return <ProductPage kind="STEAM_GAME" params={params} />;
}
