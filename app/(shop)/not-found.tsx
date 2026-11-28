import { NotFoundView, notFoundMetadata } from "@/components/shop/not-found-view";

/**
 * Storefront 404, inside the shop chrome (header, footer, tab bar). Every
 * notFound() under (shop) lands here, and so does every unmatched URL: the
 * @modal catch-all matches all paths, so `(shop)/default.tsx` calls notFound().
 */
export const generateMetadata = notFoundMetadata;

export default function ShopNotFound() {
  return <NotFoundView />;
}
