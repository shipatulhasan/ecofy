"use client";

import { SlidersHorizontalIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { shopContent } from "@/lib/config/shop";
import { countActiveFilters, ShopParam } from "@/lib/shop-params";
import { cn } from "@/lib/utils";
import { FilterStateProvider, type FilterState } from "./filter-state";
import { useShopParams } from "./use-shop-params";

/** The design's green "Filter" pill (131×45): the laptop+ sidebar toggle (shop-shell.tsx). */
export const FILTER_PILL =
  "inline-flex h-11.25 shrink-0 items-center gap-3 rounded-full bg-primary px-6 text-copy font-semibold text-primary-foreground transition-colors hover:bg-brand-dark";

/** Params the sheet's "Clear" keeps: they aren't filters. */
const KEEP_ON_CLEAR = [ShopParam.sort, ShopParam.view] as const;
const COUNT_DEBOUNCE_MS = 300;

/**
 * Mobile/tablet filter bottom sheet (designs/mobile/Shop.dc.html, Shop-mobile-filters.png).
 * The toolbar's "Filter [n]" button opens it; `children` is the server-rendered
 * <FilterPanel variant="sheet"> (same controls as the laptop sidebar).
 *
 * - Choices are a DRAFT: seeded from the URL each time the sheet opens, held here and
 *   handed to the controls through <FilterStateProvider>. The URL only changes on
 *   "Show N results"; closing any other way (×, Esc, overlay, swipe) discards it.
 * - N is the draft's result count, fetched (debounced, aborted when superseded) from
 *   GET /api/shop/count. "Clear" empties the draft's filters, keeping sort and view.
 * - `/shop?filters=open` (the Home header's filter button) opens it on arrival; the
 *   param is dropped right away so Back / reload don't reopen it.
 */
export function FilterSheet({ children }: { children: React.ReactNode }) {
  const t = shopContent.app;
  const searchParams = useSearchParams();
  const live = useShopParams();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [counting, setCounting] = useState(false);

  function openWith(next: boolean) {
    if (next) {
      // Fresh draft from the URL (drop the one-shot `filters` flag).
      const seed = new URLSearchParams(searchParams.toString());
      seed.delete("filters");
      seed.delete(ShopParam.page);
      setDraft(seed.toString());
    }
    setOpen(next);
  }

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("filters") !== "open") return;
    url.searchParams.delete("filters");
    window.history.replaceState(null, "", url);
    // Reading the URL after hydration (no extra Suspense boundary for a one-shot flag).
    const seed = new URLSearchParams(url.search);
    seed.delete(ShopParam.page);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(seed.toString());
    setOpen(true);
  }, []);

  // Live "Show N results" for the draft.
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCounting(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/shop/count?${draft}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(String(res.status));
        const { total } = (await res.json()) as { total: number };
        setCount(total);
      } catch {
        if (!ctrl.signal.aborted) setCount(null); // fall back to "Show results"
      } finally {
        if (!ctrl.signal.aborted) setCounting(false);
      }
    }, COUNT_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [open, draft]);

  const state = useMemo<FilterState>(
    () => ({
      params: new URLSearchParams(draft),
      update: (mutate) =>
        setDraft((qs) => {
          const next = new URLSearchParams(qs);
          mutate(next);
          next.delete(ShopParam.page);
          return next.toString();
        }),
      appearance: "sheet",
    }),
    [draft],
  );

  function clear() {
    setDraft((qs) => {
      const prev = new URLSearchParams(qs);
      const next = new URLSearchParams();
      for (const k of KEEP_ON_CLEAR) for (const v of prev.getAll(k)) next.append(k, v);
      return next.toString();
    });
  }

  function apply() {
    const next = new URLSearchParams(draft);
    live.update((p) => {
      for (const k of [...new Set(p.keys())]) p.delete(k);
      next.forEach((v, k) => p.append(k, v));
    });
    setOpen(false);
  }

  const applied = countActiveFilters(live.params);

  return (
    <BottomSheet
      open={open}
      onOpenChange={openWith}
      size="tall"
      closeButton
      appHandle
      title={shopContent.filters.sheetTitle}
      trigger={
        <button
          type="button"
          aria-label={applied > 0 ? `${shopContent.filters.button}, ${applied} active` : shopContent.filters.button}
          className="press flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary-strong px-3 text-copy font-semibold text-primary-strong-foreground"
        >
          <SlidersHorizontalIcon aria-hidden className="size-4 stroke-2" />
          {shopContent.filters.button}
          {applied > 0 && (
            <span
              aria-hidden
              className="grid h-5 min-w-5 place-items-center rounded-full bg-background px-1 text-[0.6875rem] leading-none text-primary-strong"
            >
              {applied}
            </span>
          )}
        </button>
      }
      footer={
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={clear}
            className="press h-12.5 shrink-0 rounded-[0.875rem] border border-border bg-background px-5.5 text-copy font-semibold text-foreground"
          >
            {t.clear}
          </button>
          <button
            type="button"
            onClick={apply}
            aria-busy={counting}
            className={cn(
              "press h-12.5 min-w-0 flex-1 truncate rounded-[0.875rem] bg-primary-strong px-4 text-base font-semibold text-primary-strong-foreground",
              "transition-opacity aria-busy:opacity-90",
            )}
          >
            <span aria-live="polite">{t.showResults(count)}</span>
          </button>
        </div>
      }
    >
      <FilterStateProvider value={state}>
        <div className="pt-4">{children}</div>
      </FilterStateProvider>
    </BottomSheet>
  );
}
