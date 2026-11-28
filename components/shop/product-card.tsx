import { EyeIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { discountPercent } from "@/lib/money";
import type { ProductCardData } from "@/lib/queries/catalog";
import { AddToCartButton } from "./product/add-to-cart-button";
import { CountdownTimer } from "./countdown-timer";
import { PriceTag } from "./price-tag";
import { ProductBadge } from "./product-badge";
import { StarRating } from "./star-rating";
import { WishlistButton } from "./product/wishlist-button";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * THE product card (Figma "Product 5n" / "Product 4x" / "BIG Products").
 *
 * - default: image, name, price (+ compare-at), stars, round add-to-cart bag;
 *   wishlist + quick view appear top-right on hover (always visible below laptop,
 *   where there is no hover). Quick view opens /quick/[slug], intercepted as a
 *   modal (dialog from laptop, bottom sheet below) over the current page.
 * - spotlight: the large Hot Deals card — action row, centered text, feedback
 *   count and the deal countdown.
 * - framed: "Product 4x" (Shop grid) — same content as default, but a rounded,
 *   standalone card for gapped grids (<ProductGrid borders="gap">).
 * - compact: Shop sidebar "Sale Products" row (312×112) — image left, name /
 *   price / stars right, the whole card is the link.
 *
 * `mobile="app"` (Home): below laptop, the app card from designs/mobile/HomeFeed.dc.html
 * (rounded, a muted 116 design-px image box, name, stars + rating, bold price over the
 * struck one, a 44px square plus button and a 44px heart; no quick view). The
 * spotlight becomes a horizontal highlight card (image left, chip countdown, full
 * "Add to cart"). From laptop every class resolves to the variant above, unchanged.
 *
 * "Out of Stock" is added automatically before any other chip.
 *
 * Server Component; only the buttons are client leaves. The product name is a
 * stretched link (`data-slot="card-link"`), buttons sit above it (z-10), so nothing
 * interactive is nested. Cards have no outer margins: <ProductGrid borders="shared">
 * and <ProductRail> add the shared-border offsets. Below laptop, pressing the card
 * scales it (`press-card`) and opening it slides the PDP in (`nav-forward`).
 * Lay default cards out with <ProductGrid> (shared 1px borders).
 */
export type ProductCardProps = {
  product: ProductCardData;
  variant?: "default" | "spotlight" | "framed" | "compact";
  /** Extra chips after the automatic "Sale N%" (e.g. "Best Sale"). */
  badges?: string[];
  /** next/image sizes; defaults to the Home 2 / 3 / 4 / 5 grid. */
  sizes?: string;
  countdownLabel?: string;
  /** "eager" for above-the-fold cards (first grid row): loads now, high fetch priority. */
  imageLoading?: "eager" | "lazy";
  /** "app": the mobile app card below laptop (default and spotlight variants). */
  mobile?: "app";
  /** App card image box: "tall" = 132 design-px (Shop grid); default 116 (Home rails). */
  appImage?: "default" | "tall";
  className?: string;
};

export const PRODUCT_GRID_SIZES = `${laptopSizes(264)}, (width >= 48rem) 33vw, 50vw`;
/** Shop listing: 312 sidebar + 3 × 312 design-px on laptop+; 3 / 2 below. */
export const LISTING_GRID_SIZES = `${laptopSizes(312)}, (width >= 48rem) 33vw, 50vw`;
const SPOTLIGHT_SIZES = `${laptopSizes(528)}, (width >= 48rem) 66vw, 100vw`;

export function ProductCard({
  product,
  variant = "default",
  badges = [],
  sizes,
  countdownLabel = "Hurry up! Offer ends In:",
  imageLoading,
  mobile,
  appImage = "default",
  className,
}: ProductCardProps) {
  const off = discountPercent(product.priceCents, product.compareAtCents);
  const href = `/product/${product.slug}`;
  const spotlight = variant === "spotlight";
  const framed = variant === "framed";
  const eager = imageLoading === "eager";
  const app = mobile === "app" && (variant === "default" || spotlight);
  const rating = <span className="text-[0.6875rem] text-text-subtle laptop:hidden">{product.ratingAvg.toFixed(1)}</span>;

  if (variant === "compact") return <CompactCard product={product} href={href} className={className} />;

  return (
    <article
      className={cn(
        "group/card press-card relative flex h-full flex-col border border-border bg-card",
        "hover:z-10 hover:border-brand-dark hover:shadow-card-hover focus-within:z-10 focus-within:border-brand-dark",
        framed && "rounded-lg",
        // Design: the spotlight sits above its shared-border neighbours (all 4 edges green) with the green glow at rest.
        spotlight && "border-brand-dark laptop:z-10 laptop:shadow-card-hover",
        app && !spotlight && "gap-1.5 rounded-2xl p-2 laptop:gap-0 laptop:p-0",
        app &&
          spotlight &&
          "grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3 rounded-[1.25rem] border-[0.09375rem] border-primary p-3 laptop:flex laptop:items-stretch laptop:gap-0 laptop:border laptop:border-brand-dark laptop:p-0",
        className,
      )}
    >
      {/* badges */}
      <div
        className={cn(
          "absolute z-10 flex gap-2",
          spotlight ? "top-6 left-6" : "top-4 left-4",
          app && (spotlight ? "top-4.5 left-4.5 laptop:top-6 laptop:left-6" : "top-3.5 left-3.5 laptop:top-4 laptop:left-4"),
        )}
      >
        {!product.inStock && (
          <ProductBadge tone="dark" app={app}>
            Out of Stock
          </ProductBadge>
        )}
        {off > 0 && (
          <ProductBadge tone="sale" app={app}>
            Sale {off}%
          </ProductBadge>
        )}
        {badges.map((b) => (
          // App spotlight: "Best Sale" sits in the text column below laptop (see below).
          <ProductBadge key={b} tone="info" className={cn(app && spotlight && "hidden laptop:inline-flex")}>
            {b}
          </ProductBadge>
        ))}
      </div>

      {/* image */}
      <div
        className={cn(
          "relative overflow-hidden",
          spotlight ? "px-6 pt-16" : "p-1.25",
          app &&
            (spotlight
              ? "h-35 rounded-[0.875rem] bg-muted p-0 laptop:h-auto laptop:rounded-none laptop:bg-transparent laptop:px-6 laptop:pt-16"
              : cn(
                  "rounded-xl bg-muted p-0 laptop:h-auto laptop:rounded-none laptop:bg-transparent laptop:p-1.25",
                  appImage === "tall" ? "h-33" : "h-29 tablet:h-32",
                )),
        )}
      >
        <div
          className={cn(
            "relative w-full transition-[scale] duration-500 ease-out motion-safe:laptop:group-hover/card:scale-[1.04]",
            // framed = Shop.png "Product 4x" (312×407): image box 302×320 (listing/skeletons.tsx matches it)
            spotlight ? "aspect-[480/290]" : framed ? "aspect-[302/320]" : "aspect-[254/240]",
            app && (spotlight ? "aspect-auto h-full laptop:aspect-[480/290] laptop:h-auto" : "aspect-auto h-full laptop:aspect-[254/240] laptop:h-auto"),
          )}
        >
          {product.image ? (
            <Image
              src={product.image.url}
              alt={product.image.alt}
              fill
              sizes={sizes ?? (spotlight ? SPOTLIGHT_SIZES : framed ? LISTING_GRID_SIZES : PRODUCT_GRID_SIZES)}
              loading={imageLoading}
              fetchPriority={eager ? "high" : undefined}
              placeholder={product.image.blurDataURL ? "blur" : "empty"}
              blurDataURL={product.image.blurDataURL ?? undefined}
              className={cn("object-contain", framed && "rounded-t-lg", app && "mix-blend-multiply laptop:mix-blend-normal", app && !product.inStock && "opacity-45 laptop:opacity-100")}
            />
          ) : (
            <div className="size-full bg-muted" aria-hidden />
          )}
        </div>
        {!spotlight && (
          <div
            className={cn(
              // z-10: the slide-in `translate` makes this a stacking context, so it must sit
              // above the stretched card link itself (children's z-10 can't escape it).
              "absolute top-4 right-4 z-10 flex flex-col gap-1.5 transition-[opacity,translate] duration-300 ease-out",
              app && "top-0 right-0 laptop:top-4 laptop:right-4",
              "laptop:pointer-events-none laptop:opacity-0 laptop:group-hover/card:pointer-events-auto laptop:group-hover/card:opacity-100 laptop:group-focus-within/card:pointer-events-auto laptop:group-focus-within/card:opacity-100",
              // Slide in from the right on hover (laptop+, motion-safe).
              "motion-safe:laptop:translate-x-3 motion-safe:laptop:group-hover/card:translate-x-0 motion-safe:laptop:group-focus-within/card:translate-x-0",
            )}
          >
            <WishlistButton productId={product.id} name={product.name} appearance={app ? "app-card" : "card"} />
            <QuickViewLink slug={product.slug} name={product.name} className={cn(app && "hidden laptop:grid")} />
          </div>
        )}
      </div>

      {spotlight ? (
        <div
          className={cn(
            "flex flex-1 flex-col items-center gap-4 px-6 pt-2 pb-6 text-center",
            app && "min-w-0 items-stretch gap-1.25 p-0 text-left laptop:items-center laptop:gap-4 laptop:px-6 laptop:pt-2 laptop:pb-6 laptop:text-center",
          )}
        >
          <div className={cn("flex w-full items-center gap-2", app && "order-last mt-0.5 laptop:order-none laptop:mt-0")}>
            <WishlistButton
              productId={product.id}
              name={product.name}
              className={cn("size-11.5 border-none bg-muted-strong", app && "hidden laptop:grid")}
            />
            <AddToCartButton
              appearance="full"
              app={app}
              variantId={product.variantId}
              name={product.name}
              inStock={product.inStock}
              preview={cartPreview(product)}
            />
            <QuickViewLink
              slug={product.slug}
              name={product.name}
              className={cn("size-11.5 border-none bg-muted-strong", app && "hidden laptop:grid")}
            />
          </div>
          <div className={cn("flex flex-col items-center gap-1.5", app && "items-start gap-1 laptop:items-center laptop:gap-1.5")}>
            {app &&
              badges.map((b) => (
                <ProductBadge key={b} tone="info" app className="bg-info-soft text-info-strong laptop:hidden">
                  {b}
                </ProductBadge>
              ))}
            <h3
              className={cn(
                "text-h4 font-normal text-brand-dark",
                app && "w-full truncate text-[0.9375rem] leading-snug font-semibold text-foreground laptop:w-auto laptop:text-h4 laptop:leading-[1.4] laptop:font-normal laptop:text-brand-dark",
              )}
            >
              <Link
                href={href}
                transitionTypes={["nav-forward"]}
                data-slot="card-link"
                className="after:absolute after:inset-0"
              >
                {product.name}
              </Link>
            </h3>
            <PriceTag priceCents={product.priceCents} compareAtCents={product.compareAtCents} size="lg" app={app} />
            <div className="flex items-center gap-1">
              <StarRating rating={product.ratingAvg} starClassName={app ? "size-3 laptop:size-4.5" : "size-4.5"} />
              <span className={cn("text-caption text-muted-foreground", app && "text-[0.6875rem] text-text-subtle laptop:text-caption laptop:text-muted-foreground")}>
                ({product.reviewCount} Feedback)
              </span>
            </div>
          </div>
          {product.dealEndsAt && (
            <div className={cn("flex flex-col items-center gap-2", app && "items-start gap-1 laptop:items-center laptop:gap-2")}>
              <p className={cn("text-copy text-muted-foreground", app && "text-[0.6875rem] text-text-subtle laptop:text-copy laptop:text-muted-foreground")}>
                {countdownLabel}
              </p>
              <CountdownTimer endsAt={product.dealEndsAt} size="sm" app={app} />
            </div>
          )}
        </div>
      ) : (
        <div
          className={cn(
            "flex items-center gap-2",
            framed ? "px-3 pb-4 tablet:px-4 tablet:pb-5" : "px-3 pb-3",
            // App: name / stars / price + button as a 2-column grid below laptop.
            app && "grid grid-cols-[minmax(0,1fr)_auto] gap-x-1 gap-y-1.5 px-0 pb-0 laptop:flex laptop:gap-2 laptop:px-3 laptop:pb-3",
          )}
        >
          <div className={cn("flex min-w-0 flex-1 flex-col", app && "contents laptop:flex")}>
            <h3
              className={cn(
                "truncate text-copy text-text-body transition-colors group-hover/card:text-brand-dark",
                app && "col-span-2 text-[0.8125rem] leading-snug font-medium text-foreground laptop:text-copy laptop:leading-normal laptop:font-normal laptop:text-text-body",
              )}
            >
              <Link
                href={href}
                transitionTypes={["nav-forward"]}
                data-slot="card-link"
                className="after:absolute after:inset-0 focus-visible:outline-none"
              >
                {product.name}
              </Link>
            </h3>
            <PriceTag
              priceCents={product.priceCents}
              compareAtCents={product.compareAtCents}
              app={app}
              className={cn(app && "row-start-3 self-center laptop:self-auto")}
            />
            {app ? (
              <div className="col-span-2 row-start-2 flex items-center gap-1 laptop:contents">
                <StarRating rating={product.ratingAvg} className="laptop:mt-1.5" />
                {rating}
              </div>
            ) : (
              <StarRating rating={product.ratingAvg} className="mt-1.5" />
            )}
          </div>
          {/* App card, several options: below laptop the "+" opens the Quick View picker instead. */}
          {app && product.inStock && product.variantCount > 1 && (
            <Link
              href={`/quick/${product.slug}`}
              prefetch
              scroll={false}
              aria-label={`Choose options for ${product.name}`}
              className="press relative z-10 col-start-2 row-start-3 grid size-11 place-items-center rounded-[0.875rem] bg-primary-strong text-primary-strong-foreground tap-target laptop:hidden"
            >
              <PlusIcon aria-hidden className="size-5 stroke-[2.4]" />
            </Link>
          )}
          <AddToCartButton
            variantId={product.variantId}
            name={product.name}
            inStock={product.inStock}
            preview={cartPreview(product)}
            app={app}
            className={cn(
              app && "col-start-2 row-start-3",
              app && product.inStock && product.variantCount > 1 && "hidden laptop:grid",
            )}
          />
        </div>
      )}
    </article>
  );
}

/** Mini-cart row data for an add from this card (shown before the server answers). */
const cartPreview = (p: ProductCardData) => ({
  productId: p.id,
  slug: p.slug,
  name: p.name,
  variantName: p.variantName,
  image: p.image ? { url: p.image.url, alt: p.image.alt } : null,
  unitCents: p.priceCents,
  compareAtCents: p.compareAtCents,
  stock: p.stock,
});

/** Shop sidebar "Sale Products" row (Figma "Product" 312×112). */
function CompactCard({ product, href, className }: { product: ProductCardData; href: string; className?: string }) {
  return (
    <article
      className={cn(
        "group/card press-card relative flex items-center gap-1.5 rounded-lg border border-border bg-card p-2 pr-4",
        "hover:border-brand-dark hover:shadow-card-hover focus-within:border-brand-dark",
        className,
      )}
    >
      <div className="relative size-24 shrink-0">
        {product.image ? (
          <Image src={product.image.url} alt={product.image.alt} fill sizes="96px" className="object-contain" />
        ) : (
          <div className="size-full rounded-md bg-muted" aria-hidden />
        )}
      </div>
      <div className="flex min-w-0 flex-col">
        <h3 className="truncate text-copy text-text-body transition-colors group-hover/card:text-brand-dark">
          <Link
            href={href}
            transitionTypes={["nav-forward"]}
            data-slot="card-link"
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </h3>
        <PriceTag priceCents={product.priceCents} compareAtCents={product.compareAtCents} />
        <StarRating rating={product.ratingAvg} className="mt-1" />
      </div>
    </article>
  );
}

/**
 * Eye button → /quick/[slug], intercepted by app/(shop)/@modal/(.)quick/[slug] as
 * the Quick View modal. Fully prefetched (shell + cached product) so it opens at
 * once; no scroll reset and no page transition, since the page stays put.
 */
function QuickViewLink({ slug, name, className }: { slug: string; name: string; className?: string }) {
  return (
    <Link
      href={`/quick/${slug}`}
      prefetch
      scroll={false}
      aria-label={`Quick view ${name}`}
      className={cn(
        "press relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-muted bg-background text-foreground tap-target hover:bg-primary hover:text-primary-foreground",
        className,
      )}
    >
      <EyeIcon aria-hidden className="size-5" />
    </Link>
  );
}
