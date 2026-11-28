import { connection } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import type { Section } from "@/lib/config/home";
import { getFeaturedProducts, getHotDeals, getPopularProducts } from "@/lib/queries/catalog";
import { ProductCard } from "../product-card";
import {
  APP_CARD,
  APP_SPOTLIGHT_CELL,
  capBelowLaptop,
  fullRowClasses,
  ProductRail,
  ProductRailItem,
  ProductRailSkeleton,
} from "../product-grid";
import { SectionHeading } from "../section-heading";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * The three product sections of Home. Each streams on its own behind a skeleton
 * that matches the card layout; the queries are "use cache" + cacheTag(products).
 *
 * Below laptop (designs/mobile/HomeFeed.dc.html) the cards are the app cards
 * (`mobile="app"`): Popular / Featured are rails of 156 design-px cards (11rem on
 * tablet, so more show), Hot Deals is the wide highlight card over a 2-column grid
 * of 6 (3 columns on tablet). From laptop it is the shared-border grid from the PNG
 * (5 columns, partial rows trimmed).
 */

/** App rail cards: 9.75rem / 11rem below laptop; grid columns above. */
const RAIL_SIZES = `${laptopSizes(264)}, (width >= 48rem) 176px, 156px`;
/** Hot Deals grid cells: 2 / 3 columns below laptop. */
const GRID_SIZES = `${laptopSizes(264)}, (width >= 48rem) 33vw, 50vw`;
/** Hot Deals cards shown below laptop (3 rows of 2 / 2 rows of 3). */
const HOT_DEALS_BELOW_LAPTOP = 6;

function ProductSection({
  id,
  section,
  children,
}: {
  id: string;
  section: Section;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="reveal flex flex-col gap-3 tablet:gap-4 laptop:gap-8">
      <SectionHeading id={id} section={section} />
      {children}
    </section>
  );
}

const Empty = () => <p className="text-copy text-muted-foreground">No products yet.</p>;

// ── Popular Products (2 rows × 5) ──
export function PopularProducts({ section }: { section: Section }) {
  return (
    <ProductSection id="popular-products" section={section}>
      <Suspense fallback={<ProductRailSkeleton count={10} app />}>
        <PopularProductsGrid />
      </Suspense>
    </ProductSection>
  );
}

async function PopularProductsGrid() {
  await connection();
  const products = await getPopularProducts(10);
  if (products.length === 0) return <Empty />;
  const fit = fullRowClasses(products.length, { fromLayer: 2 });
  return (
    <ProductRail size="app-product" className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
      {products.map((p, i) => (
        <ProductRailItem key={p.id} className={fit[i]}>
          <ProductCard product={p} mobile="app" sizes={RAIL_SIZES} className={APP_CARD} />
        </ProductRailItem>
      ))}
    </ProductRail>
  );
}

// ── Hot Deals (laptop+: gray band; spotlight card 2 × 2 + 11 cards) ──
export function HotDeals({
  section,
  spotlightBadge,
  countdownLabel,
}: {
  section: Section;
  spotlightBadge: string;
  countdownLabel: string;
}) {
  return (
    <div className="laptop:bg-muted laptop:py-15">
      <Container>
        <ProductSection id="hot-deals" section={section}>
          <Suspense fallback={<ProductRailSkeleton count={11} spotlight app capBelow={HOT_DEALS_BELOW_LAPTOP} />}>
            <HotDealsGrid spotlightBadge={spotlightBadge} countdownLabel={countdownLabel} />
          </Suspense>
        </ProductSection>
      </Container>
    </div>
  );
}

async function HotDealsGrid({ spotlightBadge, countdownLabel }: { spotlightBadge: string; countdownLabel: string }) {
  await connection();
  const [spotlight, ...rest] = await getHotDeals(12);
  if (!spotlight) return <Empty />;
  const fit = capBelowLaptop(fullRowClasses(rest.length, { leadCells: 4, fromLayer: 2 }), HOT_DEALS_BELOW_LAPTOP);
  return (
    <ProductRail mobile="grid" className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
      <ProductRailItem className={APP_SPOTLIGHT_CELL}>
        <ProductCard
          product={spotlight}
          variant="spotlight"
          mobile="app"
          badges={[spotlightBadge]}
          countdownLabel={countdownLabel}
          sizes={`${laptopSizes(528)}, 120px`}
          className={APP_CARD}
        />
      </ProductRailItem>
      {rest.map((p, i) => (
        <ProductRailItem key={p.id} className={fit[i]}>
          <ProductCard product={p} mobile="app" sizes={GRID_SIZES} className={APP_CARD} />
        </ProductRailItem>
      ))}
    </ProductRail>
  );
}

// ── Featured Products (1 row × 5) ──
export function FeaturedProducts({ section }: { section: Section }) {
  return (
    <ProductSection id="featured-products" section={section}>
      <Suspense fallback={<ProductRailSkeleton count={5} app />}>
        <FeaturedProductsGrid />
      </Suspense>
    </ProductSection>
  );
}

async function FeaturedProductsGrid() {
  await connection();
  const products = await getFeaturedProducts(5);
  if (products.length === 0) return <Empty />;
  const fit = fullRowClasses(products.length, { fromLayer: 2 });
  return (
    <ProductRail size="app-product" className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
      {products.map((p, i) => (
        <ProductRailItem key={p.id} className={fit[i]}>
          <ProductCard product={p} mobile="app" sizes={RAIL_SIZES} className={APP_CARD} />
        </ProductRailItem>
      ))}
    </ProductRail>
  );
}
