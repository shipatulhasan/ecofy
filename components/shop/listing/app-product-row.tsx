import { PlusIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { shopContent } from "@/lib/config/shop";
import { discountPercent } from "@/lib/money";
import type { ProductCardData } from "@/lib/queries/catalog";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "../product/add-to-cart-button";
import { WishlistButton } from "../product/wishlist-button";
import { PriceTag } from "../price-tag";
import { ProductBadge } from "../product-badge";
import { StarRating } from "../star-rating";

/**
 * Mobile Shop list view row (designs/mobile/Shop.dc.html, `isList`): a 96px image,
 * name, stars · stock, price + struck price, heart and "+" stacked on the right.
 * Below laptop only (the list view doesn't exist from laptop up). Rendered from the
 * client listing (app-results.tsx), so no server-only imports here.
 *
 * Out of stock: image at 45% and a disabled "+". Products with more than one variant
 * open the Quick View sheet (variant picker) instead of adding the default variant.
 */
export function AppProductRow({ product, imageLoading }: { product: ProductCardData; imageLoading?: "eager" | "lazy" }) {
  const t = shopContent.app;
  const off = discountPercent(product.priceCents, product.compareAtCents);
  const eager = imageLoading === "eager";
  return (
    <article className="group/card press-card relative flex items-center gap-3 rounded-2xl border border-border bg-card p-2">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            sizes="96px"
            loading={imageLoading}
            fetchPriority={eager ? "high" : undefined}
            className={cn("object-contain mix-blend-multiply", !product.inStock && "opacity-45")}
          />
        ) : null}
        {off > 0 && product.inStock && (
          <ProductBadge tone="sale" app className="absolute top-1 left-1 rounded-[0.3125rem] px-1.25 py-px text-[0.5625rem]">
            -{off}%
          </ProductBadge>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="line-clamp-2 text-copy font-medium text-foreground">
          <Link
            href={`/product/${product.slug}`}
            transitionTypes={["nav-forward"]}
            data-slot="card-link"
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </h3>
        <div className="flex items-center gap-1 text-[0.6875rem] text-text-subtle">
          <StarRating rating={product.ratingAvg} />
          <span>
            {product.ratingAvg.toFixed(1)} · {product.inStock ? t.inStock : t.outOfStock}
          </span>
        </div>
        <PriceTag
          priceCents={product.priceCents}
          compareAtCents={product.compareAtCents}
          className="gap-x-1 [&>span]:text-[0.9375rem] [&>span]:font-semibold [&>s]:text-[0.6875rem]"
        />
      </div>
      <div className="flex shrink-0 flex-col gap-1">
        <WishlistButton
          productId={product.id}
          name={product.name}
          className="size-11 rounded-[0.875rem] border-none bg-muted-strong text-foreground hover:bg-muted-strong hover:text-foreground"
        />
        <AppAddButton product={product} />
      </div>
    </article>
  );
}

/**
 * The app card's "+": adds the default variant, or opens the Quick View sheet (with
 * the variant picker) when the product has more than one variant. Out of stock: a
 * disabled grey button.
 */
export function AppAddButton({ product, className }: { product: ProductCardData; className?: string }) {
  if (product.variantCount > 1 && product.inStock) {
    return (
      <Link
        href={`/quick/${product.slug}`}
        prefetch
        scroll={false}
        aria-label={shopContent.app.chooseOptions(product.name)}
        className={cn(
          "press relative z-10 grid size-11 shrink-0 place-items-center rounded-[0.875rem] bg-primary-strong text-primary-strong-foreground",
          className,
        )}
      >
        <PlusIcon aria-hidden className="size-5 stroke-[2.4]" />
      </Link>
    );
  }
  return (
    <AddToCartButton
      app
      variantId={product.variantId}
      name={product.name}
      inStock={product.inStock}
      preview={{
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variantName: product.variantName,
        image: product.image ? { url: product.image.url, alt: product.image.alt } : null,
        unitCents: product.priceCents,
        compareAtCents: product.compareAtCents,
        stock: product.stock,
      }}
      className={cn("disabled:bg-muted-foreground/45 disabled:opacity-100", className)}
    />
  );
}

