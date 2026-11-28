"use client";

import { ChevronLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { Rail, RailItem } from "@/components/shared/rail";
import { shopContent } from "@/lib/config/shop";
import type { StoreCategory } from "@/lib/queries/catalog";
import { ShopParam } from "@/lib/shop-params";
import { cn } from "@/lib/utils";
import { useShopParams } from "./use-shop-params";

/** Back chevron: history back, or Home when the Shop was opened directly (no history). */
export function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/", { transitionTypes: ["nav-back"] }))}
      className="press grid size-11 shrink-0 place-items-center rounded-full text-foreground"
    >
      <ChevronLeftIcon aria-hidden className="size-5.5 stroke-2" />
    </button>
  );
}

/**
 * "All" + the active top-level categories as a scrolling chip row. Tapping one
 * rewrites ?category= with router.replace (scroll kept, page reset, other filters
 * kept); the active chip follows the optimistic URL so it fills at once.
 */
export function CategoryChips({ categories }: { categories: Pick<StoreCategory, "id" | "name" | "slug">[] }) {
  const { params, update } = useShopParams();
  const current = params.get(ShopParam.category) ?? "";
  const items = [{ id: "all", name: shopContent.app.all, slug: "" }, ...categories];
  return (
    <Rail size="chip" bleed={false} aria-label="Categories" className="scroll-px-4 gap-2 px-4 pt-1 pb-1.5 tablet:gap-2">
      {items.map((c) => {
        const on = c.slug === current;
        return (
          <RailItem key={c.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => {
                if (on) return;
                update((p) => (c.slug ? p.set(ShopParam.category, c.slug) : p.delete(ShopParam.category)));
              }}
              className={cn(
                // 36px chip inside a 44px hit area (::after), as in the design.
                "press relative h-9 rounded-full border px-3.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:-inset-y-1",
                on
                  ? "border-primary-strong bg-primary-strong text-primary-strong-foreground"
                  : "border-border bg-background text-foreground",
              )}
            >
              {c.name}
            </button>
          </RailItem>
        );
      })}
    </Rail>
  );
}
