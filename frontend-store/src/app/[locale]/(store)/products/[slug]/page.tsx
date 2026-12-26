import ProductPage, { type ProductParams } from "@/components/features/product/product-page";

/** /products/:slug, every product's address before each kind had its page: moves on to it (308), an unknown one is a 404 */
export default function Page({ params }: ProductParams) {
  return <ProductPage params={params} />;
}
