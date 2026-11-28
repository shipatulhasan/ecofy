import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCategoryBySlug } from "@/lib/queries/products";
import { hasActiveFilters, isShopView, ShopParam, shopHref, toSearchParams } from "@/lib/shop-params";
import { readShopView } from "@/lib/shop-view-cookie";
import { parseShopParams } from "@/lib/validations/shop";
import { ActiveFilters } from "./active-filters";
import { SaleProductsRail, SaleProductsRailSkeleton } from "./app-extras";
import { SortSelect } from "./filters";
import { ResultCount, ShopResults } from "./shop-results";
import { COUNT_SKELETON, ResultsSkeleton } from "./skeletons";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Request-time part of the Shop page (inside <Suspense>): reads and validates the
 * search params, then renders the toolbar ([grid-area:toolbar], laptop+ only: below
 * laptop the toolbar lives in the app header, app-header.tsx) and the results
 * ([grid-area:main]) of <ShopShell>.
 *
 * - malformed ?page → redirect to the same URL without it
 * - unknown ?category → notFound()
 * - count and grid stream in boundaries keyed on the query string, so each filter
 *   change shows the skeleton instead of stale cards.
 */
export async function ShopMain({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const { filters, pageInvalid } = parseShopParams(raw);
  if (pageInvalid) redirect(shopHref({ ...filters, page: 1 }));

  const category = filters.category ? await getCategoryBySlug(filters.category) : null;
  if (filters.category && !category) notFound();

  const key = toSearchParams(filters).toString();
  // Mobile list/grid: ?view= wins, then the remembered choice. Not a filter (not in `key`).
  const urlView = Array.isArray(raw[ShopParam.view]) ? raw[ShopParam.view]![0] : raw[ShopParam.view];
  const view = isShopView(urlView) ? urlView : ((await readShopView()) ?? "grid");

  return (
    <>
      <div
        className={
          // Laptop+ only (Shop.png toolbar). Below laptop: the app header's toolbar.
          "hidden laptop:static laptop:mx-0 laptop:flex laptop:flex-col laptop:gap-3 laptop:bg-transparent laptop:px-0 laptop:py-0 laptop:backdrop-blur-none [grid-area:toolbar]"
        }
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 tablet:flex-nowrap tablet:gap-6 laptop:justify-between">
          <SortSelect className="flex-1 tablet:flex-none" />
          <div className="w-full tablet:ml-auto tablet:w-auto">
            <Suspense key={key} fallback={COUNT_SKELETON}>
              <ResultCount filters={filters} />
            </Suspense>
          </div>
        </div>
      </div>

      <div className="flex flex-col [grid-area:main] laptop:gap-section">
        {/* Laptop+: chips open the main column, so the toolbar row stays the PNG's 45px. */}
        <div className="-mb-2 hidden laptop:block empty:hidden">
          <ActiveFilters filters={filters} categoryName={category?.name} />
        </div>
        {/* Below laptop: the app chip rail, scrolling with the list (designs/mobile/Shop.dc.html). */}
        <div className="laptop:hidden">
          {hasActiveFilters(filters) ? (
            <ActiveFilters filters={filters} categoryName={category?.name} appearance="app" />
          ) : (
            <div className="h-3" />
          )}
        </div>
        <Suspense key={key} fallback={<ResultsSkeleton />}>
          <ShopResults filters={filters} view={view} />
        </Suspense>
        <div className="laptop:hidden">
          <Suspense fallback={<SaleProductsRailSkeleton />}>
            <SaleProductsRail />
          </Suspense>
        </div>
      </div>
    </>
  );
}
