import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { AppBackButton } from "@/components/shared/app-back-button";
import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { shopContent } from "@/lib/config/shop";
import { getCategories } from "@/lib/queries/catalog";
import { getCategoryBySlug, getShopProducts } from "@/lib/queries/products";
import { readShopView } from "@/lib/shop-view-cookie";
import { parseShopParams } from "@/lib/validations/shop";
import { WishlistLink } from "../header-client";
import { CategoryChips } from "./app-header-client";
import { FilterPanel } from "./filter-panel";
import { FilterSheet } from "./filter-sheet";
import { FilterPanelSkeleton } from "./skeletons";
import { SortSheet } from "./sort-sheet";
import { ViewToggle } from "./view-toggle";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * The Shop screen's app header below laptop (designs/mobile/Shop.dc.html), in place
 * of the site header (hidden on this screen by `[data-app-header]` in globals.css):
 *
 *   row 1  back · title + "N results · Categories › Name" · search · wishlist
 *   row 2  category chips (All + top-level categories)
 *   row 3  Filter [n] · Sort: Latest ▾ · … · grid | list
 *
 * One sticky block (top safe area included); `--app-header-h` mirrors its height.
 * The static parts render at once; the title/count, chips and toolbar (URL and
 * cookie reads) stream in small Suspense islands with same-size skeletons.
 */
export function ShopAppHeader({ searchParams }: { searchParams: SearchParams }) {
  return (
    <header
      data-app-header
      className="sticky top-0 z-40 border-b border-border bg-background pt-[env(safe-area-inset-top)] [view-transition-name:shop-app-header] laptop:hidden"
    >
      <div className="flex h-15 items-center gap-1 pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(0.5rem,env(safe-area-inset-left))]">
        <AppBackButton />
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <Suspense fallback={<TitleSkeleton />}>
            <Title searchParams={searchParams} />
          </Suspense>
        </div>
        <Link
          href="/search?focus=1"
          aria-label="Search products"
          className="press grid size-11 shrink-0 place-items-center rounded-full bg-muted-strong text-foreground"
        >
          <SearchIcon aria-hidden className="size-5 stroke-2" />
        </Link>
        <WishlistLink />
      </div>
      <Suspense fallback={<ChipsSkeleton />}>
        <Chips />
      </Suspense>
      <div className="flex h-13 items-center gap-2 border-t border-border px-safe-gutter">
        <Suspense fallback={<ToolbarSkeleton />}>
          <Toolbar />
        </Suspense>
      </div>
    </header>
  );
}

async function Title({ searchParams }: { searchParams: SearchParams }) {
  const { filters } = parseShopParams(await searchParams);
  const [category, { total }] = await Promise.all([
    filters.category ? getCategoryBySlug(filters.category) : null,
    // Same cached call as the grid (React cache dedupes it within the request).
    getShopProducts(filters),
  ]);
  const t = shopContent.app;
  const title = category?.name ?? (filters.q ? `“${filters.q}”` : t.allProducts);
  return (
    <>
      <h1 className="truncate text-lg font-semibold text-foreground">{title}</h1>
      <p className="truncate text-[0.6875rem] text-text-subtle" aria-live="polite">
        {t.results(total)}
        {category && (
          <>
            {" · "}
            {shopContent.crumbs.categories} › {category.name}
          </>
        )}
      </p>
    </>
  );
}

async function Chips() {
  await connection(); // request-time render so `next build` needs no DB; the query itself is cached
  const categories = await getCategories();
  return <CategoryChips categories={categories.map(({ id, name, slug }) => ({ id, name, slug }))} />;
}

async function Toolbar() {
  const fallback = (await readShopView()) ?? "grid";
  return (
    <>
      <FilterSheet>
        <Suspense fallback={<FilterPanelSkeleton />}>
          <FilterPanel variant="sheet" />
        </Suspense>
      </FilterSheet>
      <SortSheet />
      <span className="flex-1" />
      <ViewToggle fallback={fallback} />
    </>
  );
}

function TitleSkeleton() {
  return (
    <span role="status" aria-label="Loading" className="flex flex-col gap-1.5">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-3 w-44" />
    </span>
  );
}

function ChipsSkeleton() {
  return (
    <div aria-hidden className="flex gap-2 overflow-hidden px-4 pt-1 pb-1.5">
      {["w-12", "w-24", "w-22", "w-20", "w-20"].map((w, i) => (
        <Skeleton key={i} className={`h-9 shrink-0 rounded-full ${w}`} />
      ))}
    </div>
  );
}

function ToolbarSkeleton() {
  return (
    <>
      <Skeleton className="h-10 w-24 rounded-xl" />
      <Skeleton className="h-10 w-32 rounded-xl" />
      <span className="flex-1" />
      <Skeleton className="h-9.5 w-22 rounded-xl" />
    </>
  );
}
