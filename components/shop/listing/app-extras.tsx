import { ArrowRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Rail, RailItem } from "@/components/shared/rail";
import { Skeleton } from "@/components/ui/skeleton";
import { shopContent } from "@/lib/config/shop";
import { getSaleProducts } from "@/lib/queries/products";
import { PriceTag } from "../price-tag";
import { StarRating } from "../star-rating";

/**
 * Mobile Shop extras (designs/mobile/Shop.dc.html), below laptop only. Laptop+ shows
 * the same content in the sidebar (shop-aside.tsx).
 */

/**
 * "79% Discount on your first order" card, spanning a full grid row after the 6th
 * product. Copy, link and image come from `shopContent.discount` (the sidebar
 * banner's config), not from here.
 */
export function PromoCard() {
  const d = shopContent.discount;
  return (
    <Link
      href={d.cta.href}
      className="press flex min-h-31 overflow-hidden rounded-[1.125rem] bg-muted-strong text-foreground"
    >
      <span className="flex flex-1 flex-col justify-center gap-1 p-4">
        <span className="text-[1.375rem] leading-tight font-semibold">
          <span className="text-warning-strong">{d.highlight}</span> {d.title}
        </span>
        <span className="text-caption text-text-body">{d.subtitle}</span>
        <span className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-primary-strong">
          {d.mobileCta}
          <ArrowRightIcon aria-hidden className="size-3.5 stroke-[2.4]" />
        </span>
      </span>
      <span className="relative w-37.5 shrink-0">
        <Image src={d.image.url} alt="" fill sizes="150px" className="object-cover object-bottom" />
      </span>
    </Link>
  );
}

/** "Sale Products": the sidebar's query (getSaleProducts(3)) as a rail of row cards. */
export async function SaleProductsRail() {
  await connection();
  const products = await getSaleProducts(3);
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="sale-products-rail" className="flex flex-col gap-3 pt-7">
      <h2 id="sale-products-rail" className="text-[1.0625rem] font-semibold text-foreground">
        {shopContent.saleProducts}
      </h2>
      <Rail size="card" className="gap-2.5 [--rail-item:14.75rem] tablet:gap-2.5 tablet:[--rail-item:16rem]">
        {products.map((p) => (
          <RailItem key={p.id}>
            <article className="press-card relative flex h-full items-center gap-2.5 rounded-2xl border border-border bg-card p-2">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                {p.image && (
                  <Image src={p.image.url} alt="" fill sizes="64px" className="object-contain mix-blend-multiply" />
                )}
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 className="truncate text-[0.8125rem] text-foreground">
                  <Link
                    href={`/product/${p.slug}`}
                    transitionTypes={["nav-forward"]}
                    data-slot="card-link"
                    className="after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    {p.name}
                  </Link>
                </h3>
                <PriceTag
                  priceCents={p.priceCents}
                  compareAtCents={p.compareAtCents}
                  className="gap-x-1 [&>s]:text-[0.6875rem] [&>span]:text-copy [&>span]:font-semibold"
                />
                <StarRating rating={p.ratingAvg} starClassName="size-2.75" />
              </div>
            </article>
          </RailItem>
        ))}
      </Rail>
    </section>
  );
}

export function SaleProductsRailSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3 pt-7">
      <Skeleton className="h-5 w-36" />
      <div className="flex gap-2.5 overflow-hidden">
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-20 w-59 shrink-0 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
