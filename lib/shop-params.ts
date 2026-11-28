/**
 * Shop listing URL state. The URL is the source of truth for every filter:
 *   /shop?category=fresh-vegetables&min=10&max=40&rating=4&tag=Low+fat&brand=Farmary&stock=in&sort=price-asc&page=2
 *
 * Client-safe (no zod, no server imports): filter components, chips and pagination
 * all build URLs with these helpers. Parsing/validation lives in lib/validations/shop.ts.
 */

export const SHOP_PATH = "/shop";
export const SHOP_PAGE_SIZE = 15; // Shop.png: 3 columns × 5 rows
/** Mobile "Load more": at most this many pages are rebuilt on the server for `?page=N`. */
export const SHOP_MAX_CUMULATIVE_PAGES = 10;

/** Mobile listing view (`?view=list`, else the `shop_view` cookie, else grid). Not a filter. */
export const SHOP_VIEWS = ["grid", "list"] as const;
export type ShopView = (typeof SHOP_VIEWS)[number];
export const isShopView = (v: unknown): v is ShopView => v === "grid" || v === "list";

export const SHOP_SORTS = ["latest", "popular", "rating", "price-asc", "price-desc", "name"] as const;
export type ShopSort = (typeof SHOP_SORTS)[number];
export const DEFAULT_SORT: ShopSort = "latest";

/** Validated filters. Prices are whole dollars (the URL is human-readable); the query converts to cents. */
export type ShopFilters = {
  category?: string;
  q?: string;
  min?: number;
  max?: number;
  rating?: number;
  tags: string[];
  brands: string[];
  inStock: boolean;
  sort: ShopSort;
  page: number;
};

/** URL keys. Repeated keys (tag, brand) are multi-select. */
export const ShopParam = {
  category: "category",
  q: "q",
  min: "min",
  max: "max",
  rating: "rating",
  tag: "tag",
  brand: "brand",
  stock: "stock",
  sort: "sort",
  page: "page",
  view: "view",
} as const;

/** Canonical query string for a filter set: stable key order, defaults omitted. */
export function toSearchParams(f: Partial<ShopFilters>): URLSearchParams {
  const sp = new URLSearchParams();
  if (f.category) sp.set(ShopParam.category, f.category);
  if (f.q) sp.set(ShopParam.q, f.q);
  if (f.min != null) sp.set(ShopParam.min, String(f.min));
  if (f.max != null) sp.set(ShopParam.max, String(f.max));
  if (f.rating) sp.set(ShopParam.rating, String(f.rating));
  for (const t of f.tags ?? []) sp.append(ShopParam.tag, t);
  for (const b of f.brands ?? []) sp.append(ShopParam.brand, b);
  if (f.inStock) sp.set(ShopParam.stock, "in");
  if (f.sort && f.sort !== DEFAULT_SORT) sp.set(ShopParam.sort, f.sort);
  if (f.page && f.page > 1) sp.set(ShopParam.page, String(f.page));
  return sp;
}

export function shopHref(f: Partial<ShopFilters>): string {
  const qs = toSearchParams(f).toString();
  return qs ? `${SHOP_PATH}?${qs}` : SHOP_PATH;
}

/** Same filters, different page (pagination links). */
export function pageHref(f: ShopFilters, page: number): string {
  return shopHref({ ...f, page });
}

/** Any filter (not sort/page) active? Drives the chips row and the empty state copy. */
export function hasActiveFilters(f: ShopFilters): boolean {
  return Boolean(
    f.category || f.q || f.min != null || f.max != null || f.rating || f.tags.length || f.brands.length || f.inStock,
  );
}

/**
 * Pagination window: 1 2 3 4 5 … 21 (Shop.png). `siblings` pages either side of the
 * current one, first/last always shown, gaps as "ellipsis".
 */
export function pageWindow(current: number, total: number, siblings = 1): (number | "ellipsis")[] {
  if (total <= 1) return total === 1 ? [1] : [];
  const slots = siblings * 2 + 5; // first, last, current, 2 ellipses
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(current - siblings, 2);
  const right = Math.min(current + siblings, total - 1);
  const showLeftGap = left > 3;
  const showRightGap = right < total - 2;
  if (!showLeftGap) {
    const end = 3 + siblings * 2;
    return [...Array.from({ length: end }, (_, i) => i + 1), "ellipsis", total];
  }
  if (!showRightGap) {
    const start = total - (2 + siblings * 2);
    return [1, "ellipsis", ...Array.from({ length: total - start + 1 }, (_, i) => start + i)];
  }
  return [1, "ellipsis", ...Array.from({ length: right - left + 1 }, (_, i) => left + i), "ellipsis", total];
}

export type ActiveFilterChip = { key: string; label: string; href: string };

/**
 * The removable chips for the active filters, in display order. Each href is the
 * current URL without that one filter (page reset). Shared by the chip rows and the
 * mobile Filter button's count badge.
 */
export function activeFilterChips(
  filters: ShopFilters,
  { categoryName, inStockLabel, formatWhole }: { categoryName?: string; inStockLabel: string; formatWhole: (cents: number) => string },
): ActiveFilterChip[] {
  if (!hasActiveFilters(filters)) return [];
  const base: ShopFilters = { ...filters, page: 1 };
  const chips: ActiveFilterChip[] = [];

  if (filters.category) chips.push({ key: "category", label: categoryName ?? filters.category, href: shopHref({ ...base, category: undefined }) });
  if (filters.q) chips.push({ key: "q", label: `“${filters.q}”`, href: shopHref({ ...base, q: undefined }) });
  if (filters.min != null || filters.max != null) {
    const lo = filters.min != null ? formatWhole(filters.min * 100) : "";
    const hi = filters.max != null ? formatWhole(filters.max * 100) : "";
    const label = lo && hi ? `${lo} — ${hi}` : lo ? `From ${lo}` : `Up to ${hi}`;
    chips.push({ key: "price", label, href: shopHref({ ...base, min: undefined, max: undefined }) });
  }
  if (filters.rating) chips.push({ key: "rating", label: filters.rating === 5 ? "5.0 stars" : `${filters.rating}.0 & up`, href: shopHref({ ...base, rating: undefined }) });
  for (const tag of filters.tags) chips.push({ key: `tag:${tag}`, label: tag, href: shopHref({ ...base, tags: filters.tags.filter((t) => t !== tag) }) });
  for (const brand of filters.brands) chips.push({ key: `brand:${brand}`, label: brand, href: shopHref({ ...base, brands: filters.brands.filter((b) => b !== brand) }) });
  if (filters.inStock) chips.push({ key: "stock", label: inStockLabel, href: shopHref({ ...base, inStock: false }) });
  return chips;
}

/** Number of active filters (chips) in a raw query string: the filter sheet's draft. */
export function countActiveFilters(params: URLSearchParams): number {
  let n = 0;
  if (params.get(ShopParam.category)) n++;
  if (params.get(ShopParam.q)) n++;
  if (params.get(ShopParam.min) || params.get(ShopParam.max)) n++;
  if (params.get(ShopParam.rating)) n++;
  n += new Set(params.getAll(ShopParam.tag)).size + new Set(params.getAll(ShopParam.brand)).size;
  if (params.get(ShopParam.stock) === "in") n++;
  return n;
}
