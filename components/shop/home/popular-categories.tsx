import { connection } from "next/server";
import { Suspense } from "react";
import { Rail, RailItem } from "@/components/shared/rail";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { getHomeCategories } from "@/lib/queries/catalog";
import type { Section } from "@/lib/config/home";
import { CategoryTile } from "../category-tile";
import { SectionHeading } from "../section-heading";

/**
 * Popular Categories: a 4-column grid on mobile (2 rows = 8 tiles) and 6 columns on
 * tablet (2 rows = 12), as in the app design (designs/mobile/HomeFeed.dc.html); a
 * 6-column grid on laptop and desktop (desktop 6 × 200, gap 24).
 */
const GRID = "grid grid-cols-4 gap-x-2 gap-y-3.5 tablet:grid-cols-6 tablet:gap-x-3 tablet:gap-y-4 laptop:grid-cols-6 laptop:gap-6";
/** Tiles past the 8th wait for tablet (two full rows per layer). */
const fromTablet = (i: number) => (i >= 8 ? "hidden tablet:block" : undefined);

export function PopularCategories({ section }: { section: Section }) {
  return (
    <section aria-labelledby="popular-categories" className="reveal flex flex-col gap-6 tablet:gap-8">
      <SectionHeading id="popular-categories" section={section} />
      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoryGrid />
      </Suspense>
    </section>
  );
}

async function CategoryGrid() {
  await connection(); // request-time render so `next build` needs no DB; the query itself is cached
  const categories = await getHomeCategories();
  if (categories.length === 0) {
    return <p className="text-copy text-muted-foreground">No categories yet.</p>;
  }
  return (
    <Rail mobile="grid" laptop="grid" className={cn(GRID, "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500")}>
      {categories.map((c, i) => (
        <RailItem key={c.id} className={fromTablet(i)}>
          <CategoryTile category={c} />
        </RailItem>
      ))}
    </Rail>
  );
}

function CategoriesSkeleton() {
  return (
    <Rail mobile="grid" laptop="grid" className={GRID} role="status" aria-label="Loading categories">
      {Array.from({ length: 12 }, (_, i) => (
        <RailItem
          key={i}
          className={cn(
            "flex flex-col items-center gap-1.5 laptop:gap-4 laptop:rounded-md laptop:border laptop:border-border laptop:px-2 laptop:pt-3 laptop:pb-6",
            i >= 8 && "hidden tablet:flex",
          )}
        >
          <Skeleton className="size-18 rounded-[1.25rem] tablet:size-20 laptop:aspect-[176/130] laptop:h-auto laptop:w-full laptop:rounded-md" />
          <Skeleton className="h-3 w-2/3 laptop:h-5" />
        </RailItem>
      ))}
    </Rail>
  );
}
