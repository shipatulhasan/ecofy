import { Rail, RailItem } from "@/components/shared/rail";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Product layouts.
 *
 * - <ProductGrid>: a plain grid at every layer.
 *   - `borders="shared"` (Home PNG): 1px shared borders; children get -mt-px/-ml-px
 *     and the padding here compensates.
 *   - `borders="gap"` (Shop PNG): separate rounded cards with gaps.
 * - <ProductRail>: Home sections. A scroll-snap rail of separate cards below laptop
 *   and the shared-border grid (5 columns) from laptop up.
 *
 * Columns per layer: 2 / 3 / 5 / 5 (Home), 2 / 3 / 4 / 4 (Product 4x) or
 * 2 / 3 / 3 / 3 (Shop, beside the filter sidebar).
 */
const columns = {
  home: "grid-cols-2 tablet:grid-cols-3 laptop:grid-cols-5",
  shop: "grid-cols-2 tablet:grid-cols-3 laptop:grid-cols-4",
  sidebar: "grid-cols-2 tablet:grid-cols-3",
} as const;

type Layout = keyof typeof columns;

const borderModes = {
  shared: "pt-px pl-px *:-mt-px *:-ml-px",
  gap: "gap-3 tablet:gap-4 laptop:gap-6",
} as const;

export function ProductGrid({
  layout = "home",
  borders = "shared",
  className,
  children,
  ...props
}: { layout?: Layout; borders?: keyof typeof borderModes } & React.ComponentProps<"div">) {
  return (
    <div className={cn("grid", columns[layout], borderModes[borders], className)} {...props}>
      {children}
    </div>
  );
}

/**
 * Rail below laptop, shared-border 5-column Home grid from laptop. Children: <ProductRailItem>.
 * Home's app cards use `size="app-product"`; `mobile="grid"` (Hot Deals) is a 2 / 3
 * column grid below laptop instead of a rail.
 */
export function ProductRail({ className, size = "product", mobile = "rail", ...props }: React.ComponentProps<typeof Rail>) {
  return (
    <Rail
      size={size}
      mobile={mobile}
      laptop="grid"
      className={cn(
        mobile === "grid" && "grid grid-cols-2 tablet:grid-cols-3",
        "laptop:grid-cols-5 laptop:gap-0 laptop:pt-px laptop:pl-px",
        className,
      )}
      {...props}
    />
  );
}

export function ProductRailItem({ className, ...props }: React.ComponentProps<"li">) {
  return <RailItem className={cn("laptop:-mt-px laptop:-ml-px", className)} {...props} />;
}

/** Card classes inside a ProductRail: rounded separate cards below laptop, square shared cells above. */
export const RAIL_CARD = "rounded-lg laptop:rounded-none";

/** Spotlight cell (Hot Deals): 2 columns × 2 rows in the laptop+ grid, a wide rail item below. */
export const SPOTLIGHT_CELL = "w-[88%] tablet:w-[60%] laptop:col-span-2 laptop:row-span-2 laptop:w-auto";

/** App cards (`mobile="app"`): their own rounded corners below laptop, square shared cells above. */
export const APP_CARD = "laptop:rounded-none";
/** App spotlight cell: full width above the mobile/tablet grid, 2 × 2 from laptop. */
export const APP_SPOTLIGHT_CELL = "col-span-full laptop:col-span-2 laptop:row-span-2";

/**
 * Hot Deals below laptop shows the spotlight + 6 cards (3 rows of 2 / 2 rows of 3).
 * Merges that cap with the laptop+ full-row classes from fullRowClasses().
 */
export function capBelowLaptop(fit: string[], cap: number): string[] {
  return fit.map((f, i) => {
    if (i < cap) return f;
    return f.includes("laptop:hidden") ? "hidden" : cn("hidden laptop:block", f);
  });
}

const COLUMNS: Record<Layout, readonly [number, number, number, number]> = {
  home: [2, 3, 5, 5],
  shop: [2, 3, 4, 4],
  sidebar: [2, 3, 3, 3],
};
// Literal class names so Tailwind generates them.
const SHOW = ["block", "tablet:block", "laptop:block", "desktop:block"] as const;
const HIDE = ["hidden", "tablet:hidden", "laptop:hidden", "desktop:hidden"] as const;

/**
 * Per-item classes that hide the items which would leave a partial last row on each
 * layer (e.g. 10 products → 10 / 9 / 10 / 10). CSS only, no width detection. Apply
 * them to the grid cell (the <li>).
 *
 * - `leadCells`: cells taken before the items (4 for a spotlight card).
 * - `fromLayer`: first layer that is a grid. Use 2 for a rail below laptop, where
 *   every item stays visible.
 */
export function fullRowClasses(
  count: number,
  { layout = "home", leadCells = 0, fromLayer = 0 } = {} as {
    layout?: Layout;
    leadCells?: number;
    fromLayer?: number;
  },
): string[] {
  const keep = COLUMNS[layout].map((cols, layer) => {
    if (layer < fromLayer) return count;
    const cells = leadCells + count;
    const full = Math.max(cols, Math.floor(cells / cols) * cols);
    return Math.min(count, full - leadCells);
  });
  return Array.from({ length: count }, (_, i) => {
    let prev = true; // shown by default
    const out: string[] = [];
    keep.forEach((k, layer) => {
      const visible = i < k;
      if (visible !== prev || (layer === 0 && !visible)) out.push(visible ? SHOW[layer]! : HIDE[layer]!);
      prev = visible;
    });
    return out.join(" ");
  });
}

export function ProductCardSkeleton({
  spotlight = false,
  app = false,
  className,
}: {
  spotlight?: boolean;
  /** Mirrors ProductCard `mobile="app"`: the app card shape below laptop, the same as default above. */
  app?: boolean;
  className?: string;
}) {
  if (app) return spotlight ? <AppSpotlightSkeleton className={className} /> : <AppCardSkeleton className={className} />;
  return (
    <div aria-hidden className={cn("flex h-full flex-col border border-border bg-card", className)}>
      <div className={spotlight ? "flex-1 px-6 pt-16" : "p-1.25"}>
        <Skeleton className={cn("w-full", spotlight ? "aspect-[480/290]" : "aspect-[254/240]")} />
      </div>
      {spotlight ? (
        <div className="flex flex-col items-center gap-3 px-6 pt-2 pb-6">
          <Skeleton className="h-11 w-full rounded-full" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-10 w-2/3" />
        </div>
      ) : (
        <div className="flex items-center gap-2 px-3 pb-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="size-10 rounded-full" />
        </div>
      )}
    </div>
  );
}

function AppCardSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex h-full flex-col gap-1.5 rounded-2xl border border-border bg-card p-2 laptop:gap-0 laptop:p-0", className)}>
      <div className="laptop:p-1.25">
        <Skeleton className="h-29 w-full rounded-xl tablet:h-32 laptop:aspect-[254/240] laptop:h-auto laptop:rounded-md" />
      </div>
      <div className="flex flex-col gap-1.5 laptop:flex-row laptop:items-center laptop:gap-2 laptop:px-3 laptop:pb-3">
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/3 laptop:hidden" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="hidden h-3 w-1/3 laptop:block" />
        </div>
        <Skeleton className="size-11 self-end rounded-[0.875rem] laptop:size-10 laptop:self-auto laptop:rounded-full" />
      </div>
    </div>
  );
}

function AppSpotlightSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "grid h-full grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3 rounded-[1.25rem] border border-border bg-card p-3 laptop:flex laptop:flex-col laptop:items-stretch laptop:gap-0 laptop:p-0",
        className,
      )}
    >
      <div className="laptop:flex-1 laptop:px-6 laptop:pt-16">
        <Skeleton className="h-35 w-full rounded-[0.875rem] laptop:aspect-[480/290] laptop:h-auto laptop:rounded-md" />
      </div>
      <div className="flex flex-col gap-1.5 laptop:items-center laptop:gap-3 laptop:px-6 laptop:pt-2 laptop:pb-6">
        <Skeleton className="h-4 w-1/3 laptop:order-2 laptop:h-5" />
        <Skeleton className="h-5 w-2/3 laptop:order-3 laptop:h-6 laptop:w-1/4" />
        <Skeleton className="h-3 w-1/2 laptop:order-4 laptop:h-4 laptop:w-1/3" />
        <Skeleton className="h-6 w-3/4 laptop:order-5 laptop:h-10 laptop:w-2/3" />
        <Skeleton className="h-11 w-full rounded-xl laptop:order-1 laptop:rounded-full" />
      </div>
    </div>
  );
}

/** Skeleton for a <ProductRail> section (same rail/grid geometry as the real thing). */
export function ProductRailSkeleton({
  count,
  spotlight = false,
  app = false,
  capBelow,
}: {
  count: number;
  spotlight?: boolean;
  /** Home app cards (`mobile="app"`): app-product rail, or the Hot Deals grid with `spotlight`. */
  app?: boolean;
  /** Cards shown below laptop (Hot Deals grid). */
  capBelow?: number;
}) {
  const full = fullRowClasses(count, { leadCells: spotlight ? 4 : 0, fromLayer: 2 });
  const fit = capBelow === undefined ? full : capBelowLaptop(full, capBelow);
  const grid = app && spotlight;
  return (
    <ProductRail
      role="status"
      aria-label="Loading products"
      size={app ? "app-product" : "product"}
      mobile={grid ? "grid" : "rail"}
      className={cn(spotlight && !grid && "items-start laptop:items-stretch")}
    >
      {spotlight && (
        <ProductRailItem className={grid ? APP_SPOTLIGHT_CELL : SPOTLIGHT_CELL}>
          <ProductCardSkeleton spotlight app={app} className={app ? APP_CARD : RAIL_CARD} />
        </ProductRailItem>
      )}
      {Array.from({ length: count }, (_, i) => (
        <ProductRailItem key={i} className={fit[i]}>
          <ProductCardSkeleton app={app} className={app ? APP_CARD : RAIL_CARD} />
        </ProductRailItem>
      ))}
    </ProductRail>
  );
}

/** Skeleton for a <ProductGrid>. */
export function ProductGridSkeleton({
  count,
  layout = "home",
  borders = "shared",
}: {
  count: number;
  layout?: Layout;
  borders?: keyof typeof borderModes;
}) {
  return (
    <ProductGrid layout={layout} borders={borders} role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} className={borders === "gap" ? "rounded-lg" : undefined} />
      ))}
    </ProductGrid>
  );
}
