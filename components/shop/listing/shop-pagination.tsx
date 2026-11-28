import { CirclePagination } from "@/components/shared/circle-pagination";
import { pageHref, type ShopFilters } from "@/lib/shop-params";

/** Shop.png pagination (shared circles: components/shared/circle-pagination.tsx). */
export function ShopPagination({ filters, totalPages }: { filters: ShopFilters; totalPages: number }) {
  return <CirclePagination page={filters.page} totalPages={totalPages} hrefFor={(n) => pageHref(filters, n)} />;
}
