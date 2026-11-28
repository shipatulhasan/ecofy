import { ArrowRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Rail, RailItem } from "@/components/shared/rail";
import { cn } from "@/lib/utils";
import type { Promo } from "@/lib/config/home";
import { CountdownTimer } from "../countdown-timer";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * Three promo banners.
 * - Laptop+: 424×536 banners in 3 columns, copy centred over the photo.
 * - Below laptop (designs/mobile/HomeFeed.dc.html): a rail of 264 design-px deal
 *   cards (18rem on tablet): copy on the tone colour, then a 96 design-px photo strip.
 * The "Sale of the Month" countdown is live (end of the current month).
 */
export function PromoBanners({ promos }: { promos: readonly Promo[] }) {
  return (
    <section aria-label="Deals" className="reveal">
      <Rail size="deal" laptop="grid" className="laptop:grid-cols-3 laptop:gap-6">
        {promos.map((p) => (
          <RailItem key={p.title}>
            <PromoBanner promo={p} />
          </RailItem>
        ))}
      </Rail>
    </section>
  );
}

const toneClass: Record<Promo["tone"], string> = {
  blue: "bg-info text-primary-foreground",
  dark: "bg-footer text-primary-foreground",
  yellow: "bg-warning text-foreground",
};

function PromoBanner({ promo, className }: { promo: Promo; className?: string }) {
  const inverse = promo.tone !== "yellow";
  return (
    <div
      className={cn(
        "group/banner relative isolate flex h-full flex-col overflow-hidden rounded-[1.25rem] laptop:aspect-[424/536] laptop:h-auto laptop:items-center laptop:rounded-lg laptop:px-6 laptop:pt-8 laptop:text-center",
        toneClass[promo.tone],
        className,
      )}
    >
      {/* Below laptop: the 96 design-px photo strip under the copy; laptop+: the full background. */}
      <div className="relative order-last mt-auto h-24 w-full laptop:absolute laptop:inset-0 laptop:-z-10 laptop:order-none laptop:mt-0 laptop:h-auto">
        <Image
          src={promo.image.url}
          alt=""
          fill
          sizes={`${laptopSizes(424)}, (width >= 48rem) 288px, 264px`}
          className="object-cover object-bottom transition-[scale] duration-700 ease-out motion-safe:laptop:group-hover/banner:scale-105"
        />
      </div>
      <div className="flex flex-col items-start gap-1 px-4 pt-4 pb-2.5 laptop:contents">
        <p className="text-[0.625rem] font-semibold tracking-wider uppercase laptop:text-copy laptop:font-medium laptop:tracking-wide">
          {promo.eyebrow}
        </p>
        <h2 className="text-xl leading-tight font-semibold laptop:mt-5 laptop:text-h1 laptop:leading-[1.2]">{promo.title}</h2>
        {promo.countdown && (
          <>
            <CountdownTimer mode={promo.countdown} tone="inverse" size="sm" className="-ml-2.5 justify-start laptop:hidden" />
            <CountdownTimer mode={promo.countdown} tone="inverse" className="mt-4 hidden laptop:flex" />
          </>
        )}
        {promo.price && (
          <p className="text-[0.8125rem] laptop:mt-4 laptop:text-lead">
            {promo.price.lead}{" "}
            <span className="font-bold text-warning laptop:text-h4 laptop:font-semibold">{promo.price.value}</span>
          </p>
        )}
        {promo.highlight && (
          <p className="flex items-center gap-1.5 text-[0.8125rem] laptop:mt-3 laptop:gap-3 laptop:text-lead">
            {promo.highlight.lead}
            <span className="rounded-sm bg-foreground px-1.5 py-px font-bold text-warning laptop:rounded-md laptop:px-3 laptop:py-1.5 laptop:text-h4 laptop:font-semibold">
              {promo.highlight.value}
            </span>
          </p>
        )}
        <Link
          href={promo.cta.href}
          className={cn(
            "group/cta inline-flex items-center gap-1 text-caption font-semibold transition-colors",
            "laptop:mt-6 laptop:h-11.25 laptop:gap-3 laptop:rounded-full laptop:bg-background laptop:px-8 laptop:text-copy laptop:text-primary laptop:hover:bg-secondary",
            inverse ? "text-brand-light laptop:shadow-dropdown" : "text-foreground",
          )}
        >
          {promo.cta.label}
          <span className="sr-only">: {promo.title}</span>
          <ArrowRightIcon aria-hidden className="size-3.5 transition-transform duration-300 laptop:size-5 motion-safe:group-hover/cta:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
