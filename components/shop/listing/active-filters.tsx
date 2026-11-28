import { XIcon } from "lucide-react";
import Link from "next/link";
import { Rail, RailItem } from "@/components/shared/rail";
import { shopContent } from "@/lib/config/shop";
import { formatMoneyWhole } from "@/lib/money";
import { activeFilterChips, shopHref, type ShopFilters } from "@/lib/shop-params";
import { cn } from "@/lib/utils";

/**
 * Removable chips for the active filters + "Clear all". Plain links to the URL
 * without that filter (no client JS); replace + scroll={false} like the controls.
 *
 * - "default" (laptop+, Shop.png extension): "Active filters:" label, wrapping chips.
 * - "app" (below laptop, designs/mobile/Shop.dc.html): a scrolling rail of soft green
 *   32px chips, no label; "Clear all" only when more than one filter is active.
 */
export function ActiveFilters({
  filters,
  categoryName,
  appearance = "default",
}: {
  filters: ShopFilters;
  categoryName?: string;
  appearance?: "default" | "app";
}) {
  const chips = activeFilterChips(filters, {
    categoryName,
    inStockLabel: shopContent.filters.inStock,
    formatWhole: (cents) => formatMoneyWhole(cents),
  });
  if (chips.length === 0) return null;

  if (appearance === "app") {
    return (
      <Rail size="chip" aria-label={shopContent.filters.active} className="items-center gap-2 py-3 tablet:gap-2">
        {chips.map((c) => (
          <RailItem key={c.key}>
            <Link
              href={c.href}
              replace
              scroll={false}
              aria-label={`Remove filter: ${c.label}`}
              // 32px chip, 44px hit area (::after).
              className="press relative inline-flex h-8 items-center gap-1 rounded-full bg-primary-soft pr-2 pl-3 text-caption font-medium whitespace-nowrap text-brand-dark after:absolute after:inset-x-0 after:-inset-y-1.5"
            >
              {c.label}
              <XIcon aria-hidden className="size-3.5 stroke-[2.4]" />
            </Link>
          </RailItem>
        ))}
        {chips.length > 1 && (
          <RailItem>
            <Link
              href={shopHref({ sort: filters.sort })}
              replace
              scroll={false}
              className="press tap-target inline-flex items-center px-2 text-caption font-semibold whitespace-nowrap text-primary-strong underline underline-offset-2"
            >
              {shopContent.filters.clearAll}
            </Link>
          </RailItem>
        )}
      </Rail>
    );
  }

  return (
    <div className="flex flex-col gap-2 laptop:flex-row laptop:items-center laptop:gap-3">
      <p className="text-copy text-muted-foreground">{shopContent.filters.active}</p>
      <Rail size="chip" laptop="grid" className="items-center laptop:flex laptop:flex-wrap laptop:gap-2">
        {chips.map((c) => (
          <RailItem key={c.key}>
            <Link
              href={c.href}
              replace
              scroll={false}
              aria-label={`Remove filter: ${c.label}`}
              className={cn(
                "press tap-target inline-flex items-center gap-1.5 rounded-full bg-secondary py-1.5 pr-2.5 pl-4 text-copy whitespace-nowrap text-brand-dark transition-colors",
                "hover:bg-primary hover:text-primary-foreground",
              )}
            >
              {c.label}
              <XIcon aria-hidden className="size-4" />
            </Link>
          </RailItem>
        ))}
        <RailItem>
          <Link
            href={shopHref({})}
            replace
            scroll={false}
            className="press tap-target inline-flex items-center px-2 text-copy font-medium whitespace-nowrap text-primary underline-offset-4 hover:underline"
          >
            {shopContent.filters.clearAll}
          </Link>
        </RailItem>
      </Rail>
    </div>
  );
}
