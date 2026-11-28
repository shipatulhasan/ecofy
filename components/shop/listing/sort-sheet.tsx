"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { shopContent } from "@/lib/config/shop";
import { DEFAULT_SORT, SHOP_SORTS, ShopParam, type ShopSort } from "@/lib/shop-params";
import { cn } from "@/lib/utils";
import { useShopParams } from "./use-shop-params";

/**
 * Mobile/tablet "Sort: Latest ▾" toolbar button + its short bottom sheet
 * (designs/mobile/Shop.dc.html, Shop-mobile-sort.png): radio rows; picking one
 * applies ?sort= at once (router.replace, page reset) and closes the sheet.
 * The laptop+ toolbar keeps the Select (filters.tsx → SortSelect).
 */
export function SortSheet() {
  const t = shopContent.app;
  const { params, update } = useShopParams();
  const [open, setOpen] = useState(false);
  const raw = params.get(ShopParam.sort);
  const value: ShopSort = SHOP_SORTS.includes(raw as ShopSort) ? (raw as ShopSort) : DEFAULT_SORT;
  // "name" isn't offered here (desktop only) but still gets a label when it's in the URL.
  const label = [...t.sortOptions, ...shopContent.sort.options].find((o) => o.value === value)?.label ?? value;

  return (
    <BottomSheet
      open={open}
      onOpenChange={setOpen}
      appHandle
      title={t.sortTitle}
      className="[&_[data-slot=drawer-header]]:px-5 [&_[data-slot=drawer-header]]:pt-3 [&_[data-slot=drawer-header]]:pb-2"
      trigger={
        <button
          type="button"
          aria-label={`${t.sortPrefix} ${label}`}
          className="press flex h-10 min-w-0 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-copy text-foreground"
        >
          <span className="shrink-0 text-text-subtle">{t.sortPrefix}</span>
          <b className="max-w-16 truncate font-semibold">{label}</b>
          <ChevronDownIcon aria-hidden className="size-3.5 shrink-0 stroke-[2.2]" />
        </button>
      }
    >
      <RadioGroup
        aria-label={t.sortTitle}
        value={value}
        onValueChange={(v) => {
          update((p) => (v === DEFAULT_SORT ? p.delete(ShopParam.sort) : p.set(ShopParam.sort, v)));
          setOpen(false);
        }}
        className="-mx-gutter gap-0 pb-3"
      >
        {t.sortOptions.map((o) => {
          const on = o.value === value;
          return (
            <Label
              key={o.value}
              className={cn(
                "flex h-13.5 cursor-pointer items-center justify-between px-5 text-base font-normal text-foreground",
                on && "bg-secondary font-semibold",
              )}
            >
              {o.label}
              <RadioGroupItem
                value={o.value}
                className={cn(
                  "size-5.5 border-2 border-muted-foreground/50 [&_[data-slot=radio-group-indicator]]:hidden",
                  "data-checked:border-[0.4375rem] data-checked:border-primary-strong data-checked:bg-background",
                )}
              />
            </Label>
          );
        })}
      </RadioGroup>
    </BottomSheet>
  );
}
