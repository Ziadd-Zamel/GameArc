import ProductPage, { productMetadata, type ProductParams } from "@/components/features/product/product-page";

export const generateMetadata = productMetadata;

/** /top-ups/:slug */
export default function Page({ params }: ProductParams) {
  return <ProductPage kind="TOPUP" params={params} />;
}
