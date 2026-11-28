"use client";

import { LayoutGridIcon, ListIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore, useTransition } from "react";
import { setShopView } from "@/lib/actions/shop-view";
import { shopContent } from "@/lib/config/shop";
import { isShopView, ShopParam, type ShopView } from "@/lib/shop-params";
import { cn } from "@/lib/utils";

/**
 * The choice made with the toggle in this tab: shared by the header toggle and the
 * results (different trees), so they switch together without a server round trip.
 */
let chosen: ShopView | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => listeners.delete(fn));
const getChosen = () => chosen;
const getServerChosen = () => null;

/**
 * The mobile listing view: `?view=`, else the toggle's choice in this tab (it
 * survives router updates that drop the param), else `fallback` (the server read the
 * `shop_view` cookie, else "grid"). The toggle writes `?view=` (history.replaceState)
 * and the cookie, so a reload or a plain /shop link opens in the same view.
 */
export function useShopView(fallback: ShopView): ShopView {
  const local = useSyncExternalStore(subscribe, getChosen, getServerChosen);
  const v = useSearchParams().get(ShopParam.view);
  return isShopView(v) ? v : (local ?? fallback);
}

/** Grid | list segmented toggle in the mobile toolbar (designs/mobile/Shop.dc.html). */
export function ViewToggle({ fallback }: { fallback: ShopView }) {
  const t = shopContent.app.view;
  const view = useShopView(fallback);
  const [saving, startTransition] = useTransition();

  // The action's router update commits the router's own URL when its transition
  // ends, dropping the `?view=` written before it: put it back once that has happened.
  useEffect(() => {
    if (!saving && chosen && new URL(window.location.href).searchParams.get(ShopParam.view) !== chosen) writeViewParam(chosen);
  }, [saving]);

  function choose(next: ShopView) {
    if (next === view) return;
    chosen = next;
    for (const fn of listeners) fn();
    writeViewParam(next);
    // Remember it for plain /shop links (httpOnly cookie). The view has already
    // switched; a failed save only means the next visit opens in the default.
    startTransition(async () => {
      await setShopView({ view: next });
    });
  }

  return (
    <div role="group" aria-label={t.label} className="flex shrink-0 rounded-xl border border-border">
      <ViewButton label={t.grid} on={view === "grid"} onClick={() => choose("grid")}>
        <LayoutGridIcon aria-hidden className="size-4.5 stroke-2" />
      </ViewButton>
      <ViewButton label={t.list} on={view === "list"} onClick={() => choose("list")}>
        <ListIcon aria-hidden className="size-4.5 stroke-2" />
      </ViewButton>
    </div>
  );
}

function writeViewParam(view: ShopView) {
  const url = new URL(window.location.href);
  url.searchParams.set(ShopParam.view, view);
  window.history.replaceState(window.history.state, "", url);
}

function ViewButton({ label, on, onClick, children }: { label: string; on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        // 44×38 visual (design 40×38); ::after grows the hit area to 44×46. No overflow-hidden
        // on the group, so the corners are rounded here and the hit area isn't clipped.
        "press relative grid h-9.5 w-11 place-items-center transition-colors after:absolute after:-inset-y-1 after:inset-x-0 first:rounded-l-[0.6875rem] last:rounded-r-[0.6875rem]",
        on ? "bg-primary-soft text-primary-strong" : "bg-background text-text-subtle",
      )}
    >
      {children}
    </button>
  );
}
