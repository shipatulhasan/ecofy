"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { shopContent } from "@/lib/config/shop";
import type { ProductCardData } from "@/lib/queries/catalog";
import type { ShopPage } from "@/lib/queries/products";
import { LISTING_GRID_SIZES, ProductCard } from "../product-card";
import { ShopParam, SHOP_PAGE_SIZE, type ShopView } from "@/lib/shop-params";
import { cn } from "@/lib/utils";
import { AppProductRow } from "./app-product-row";
import { useShopView } from "./view-toggle";

/** First cards load eagerly (two rows of the 2-column grid). */
const EAGER = 4;
/** The promo card spans the row after this many products (grid view). */
const PROMO_AFTER = 6;

/**
 * Mobile/tablet Shop results (designs/mobile/Shop.dc.html), below laptop only:
 * grid (2 / 3 columns) or list (1 / 2 columns) of app cards, the promo card after
 * the 6th product, then "Showing X of N", a progress bar and "Load more".
 *
 * `?page=N` on mobile means "pages 1..N": the server sends them all (`initial`), so a
 * reload, a shared link or Back rebuilds the same list. "Load more" fetches the next
 * page from GET /api/shop/products, appends it here and writes `?page=N+1` with
 * history.replaceState (no server render, no skeleton). Back from a product keeps this
 * state anyway (cacheComponents keeps the route in <Activity>). An IntersectionObserver
 * loads the next page shortly before the end; the button stays for keyboard / no-IO.
 *
 * The parent Suspense boundary is keyed on the filters, so a filter change remounts
 * this with a fresh list.
 */
export function AppResults({
  initial,
  total,
  page,
  firstPage,
  totalPages,
  query,
  fallbackView,
  promo,
}: {
  initial: ProductCardData[];
  total: number;
  page: number;
  firstPage: number;
  totalPages: number;
  /** The filters' query string without `page` (what /api/shop/products needs). */
  query: string;
  fallbackView: ShopView;
  promo: React.ReactNode;
}) {
  const t = shopContent.app;
  const view = useShopView(fallbackView);
  const [items, setItems] = useState(initial);
  const [lastPage, setLastPage] = useState(page);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const shown = (firstPage - 1) * SHOP_PAGE_SIZE + items.length;
  const hasMore = lastPage < totalPages;

  async function loadMore() {
    if (busy.current || !hasMore) return;
    busy.current = true;
    setLoading(true);
    setFailed(false);
    const next = lastPage + 1;
    try {
      const qs = new URLSearchParams(query);
      qs.set(ShopParam.page, String(next));
      const res = await fetch(`/api/shop/products?${qs}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as ShopPage;
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...data.products.filter((p) => !seen.has(p.id))];
      });
      setLastPage(next);
      // Keep the position in the URL (and any `view`) without a server round trip.
      // Only while the URL is still the Shop's: a sheet over it (Sign In, Quick
      // View) owns the URL then.
      const url = new URL(window.location.href);
      if (url.pathname === "/shop") {
        url.searchParams.set(ShopParam.page, String(next));
        window.history.replaceState(window.history.state, "", url);
      }
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  // Infinite scroll (enhancement): load when the sentinel is ~600px from view.
  const loadRef = useRef(loadMore);
  useEffect(() => {
    loadRef.current = loadMore;
  });
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || failed || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && loadRef.current(), {
      rootMargin: "0px 0px 600px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, failed, lastPage]);

  const list = view === "list";

  return (
    <div data-view={view} className="group/results flex flex-col">
      <ul
        aria-label="Products"
        className={cn(
          "grid",
          list ? "grid-cols-1 gap-2.5 tablet:grid-cols-2 tablet:gap-3" : "grid-cols-2 gap-3 tablet:grid-cols-3 tablet:gap-4",
        )}
      >
        {items.map((p, i) => (
          <Fragment key={p.id}>
            <li className="min-w-0">
              {list ? (
                <AppProductRow product={p} imageLoading={i < EAGER ? "eager" : undefined} />
              ) : (
                <ProductCard
                  product={p}
                  mobile="app"
                  appImage="tall"
                  sizes={LISTING_GRID_SIZES}
                  imageLoading={i < EAGER ? "eager" : undefined}
                />
              )}
            </li>
            {!list && i === PROMO_AFTER - 1 && firstPage === 1 && <li className="col-span-full">{promo}</li>}
          </Fragment>
        ))}
        {loading &&
          Array.from({ length: list ? 2 : 3 }, (_, i) => (
            <li key={`loading-${i}`} aria-hidden className={cn(!list && i === 2 && "hidden tablet:block")}>
              <Skeleton className={cn("w-full rounded-2xl", list ? "h-28" : "h-60")} />
            </li>
          ))}
      </ul>

      <div ref={sentinel} className="flex flex-col items-center gap-2 px-4 pt-5">
        <p className="text-caption text-text-subtle" aria-live="polite">
          {t.showing(Math.min(shown, total), total)}
        </p>
        <span aria-hidden className="h-1 w-45 overflow-hidden rounded-full bg-border">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${total > 0 ? Math.min(100, (shown / total) * 100) : 0}%` }}
          />
        </span>
        {failed && (
          <p role="alert" className="text-caption text-destructive">
            {t.loadError}
          </p>
        )}
        {hasMore && (
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            aria-busy={loading}
            className="press mt-1 h-11.5 rounded-full border-[0.09375rem] border-primary-strong bg-background px-7 text-copy font-semibold text-primary-strong transition-opacity aria-busy:opacity-60"
          >
            {t.loadMore}
          </button>
        )}
      </div>
    </div>
  );
}
