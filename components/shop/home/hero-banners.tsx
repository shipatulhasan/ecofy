import { ArrowRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Rail, RailItem } from "@/components/shared/rail";
import { RailDots } from "@/components/shared/rail-dots";
import { cn } from "@/lib/utils";
import type { HeroMain, HeroSide } from "@/lib/config/home";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * Hero (Figma "Bannar" 1319×600): main banner 872 + two side banners 423×288.
 *
 * - Laptop+: 872fr / 423fr columns, the main banner spanning both rows (as before).
 * - Below laptop (designs/mobile/HomeFeed.dc.html): a swipeable rail of 3 slides
 *   (340×196 design-px, 26rem wide on tablet) with page dots. Each slide is a solid
 *   copy panel with the photo cropped on its right edge.
 *
 * The main image is the LCP → preload (the only eager image on the page).
 */
export function HeroBanners({ main, side }: { main: HeroMain; side: readonly [HeroSide, HeroSide] }) {
  return (
    <section aria-label="Promotions" className="flex flex-col gap-2.5">
      <Rail
        size="hero"
        laptop="grid"
        className="laptop:grid-cols-[872fr_423fr] laptop:grid-rows-2 laptop:gap-6"
      >
        <RailItem className="laptop:row-span-2">
          <MainBanner banner={main} />
        </RailItem>
        {side.map((b) => (
          <RailItem
            key={b.title}
            className="motion-safe:laptop:animate-in motion-safe:laptop:fade-in motion-safe:laptop:duration-700 motion-safe:laptop:delay-300 motion-safe:laptop:fill-mode-both"
          >
            <SideBanner banner={b} />
          </RailItem>
        ))}
      </Rail>
      <RailDots count={1 + side.length} className="laptop:hidden" />
    </section>
  );
}

/** Slide box below laptop: 196 design-px tall, 20 radius (tablet scales with the wider slide). */
const SLIDE = "relative isolate flex h-49 overflow-hidden rounded-[1.25rem] tablet:h-60 laptop:h-auto laptop:rounded-lg";
/** Photo strip on the slide's right edge below laptop; the full banner background from laptop. */
const PHOTO = "absolute inset-y-0 right-0 -z-10 laptop:inset-0 laptop:w-auto";

function MainBanner({ banner }: { banner: HeroMain }) {
  return (
    <div className={cn(SLIDE, "group/banner bg-brand-forest laptop:aspect-[872/600] laptop:bg-brand-dark")}>
      <div className={cn(PHOTO, "w-37.5 tablet:w-46")}>
        <Image
          src={banner.image.url}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes={`${laptopSizes(872)}, (width >= 48rem) 184px, 150px`}
          className="object-cover object-[80%_center] motion-safe:animate-settle laptop:object-center"
        />
      </div>
      <div className="flex w-50 flex-col justify-center gap-2 p-5 pr-0 tablet:w-60 laptop:w-auto laptop:max-w-130 laptop:gap-7.5 laptop:p-10 laptop:pl-15">
        <h1 className="text-[1.375rem] leading-[1.2] font-semibold text-primary-foreground laptop:text-display motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:delay-100">
          {banner.title}
        </h1>
        <div className="laptop:border-l-2 laptop:border-brand-light laptop:pl-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:delay-200">
          <p className="flex flex-wrap items-center gap-1 text-[0.8125rem] text-primary-foreground laptop:gap-2 laptop:text-h4 laptop:font-medium">
            {banner.saleLead}
            <span className="rounded-md bg-warning px-1.5 py-0.5 font-semibold text-foreground laptop:rounded-sm laptop:px-3 laptop:text-primary-foreground">
              {banner.saleHighlight}
            </span>
          </p>
          <p className="mt-2 text-[0.6875rem] text-primary-foreground/90 laptop:text-copy laptop:text-primary-foreground/80">
            {banner.subtitle}
          </p>
        </div>
        <Link
          href={banner.cta.href}
          className="group/cta mt-1 inline-flex h-10 items-center gap-1.5 self-start rounded-full bg-background px-4.5 text-[0.8125rem] font-semibold text-primary-strong transition-colors hover:bg-secondary laptop:mt-0 laptop:h-12.75 laptop:gap-4 laptop:px-10 laptop:text-lead laptop:text-primary motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:delay-300"
        >
          {banner.cta.label}
          <ArrowRightIcon aria-hidden className="size-4 transition-transform duration-300 laptop:size-5 motion-safe:group-hover/cta:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

function SideBanner({ banner }: { banner: HeroSide }) {
  const dark = banner.tone === "dark";
  return (
    <div
      className={cn(
        SLIDE,
        // Fill the grid row (the <li> is the grid item) like the PNG's 2 stacked banners.
        "group/banner laptop:h-full laptop:min-h-0",
        dark ? "bg-brand-deep laptop:items-center laptop:justify-center laptop:bg-brand-ink laptop:text-center" : "bg-secondary laptop:bg-muted",
      )}
    >
      <div className={cn(PHOTO, "w-40 tablet:w-52")}>
        <Image
          src={banner.image.url}
          alt=""
          fill
          sizes={`${laptopSizes(423)}, (width >= 48rem) 208px, 160px`}
          className={cn(
            "object-cover transition-[scale] duration-700 ease-out motion-safe:laptop:group-hover/banner:scale-105",
            dark ? "object-center" : "object-right",
          )}
        />
      </div>
      <div
        className={cn(
          "flex w-45 flex-col gap-1.5 p-5 tablet:w-56 laptop:w-auto laptop:p-8",
          dark ? "laptop:items-center laptop:gap-2" : "laptop:max-w-none laptop:gap-4",
        )}
      >
        <p
          className={cn(
            "text-[0.6875rem] font-semibold tracking-wider uppercase laptop:text-copy laptop:font-medium laptop:tracking-wide",
            dark ? "text-brand-light laptop:text-primary-foreground" : "text-brand-dark laptop:text-foreground",
          )}
        >
          {banner.eyebrow}
        </p>
        <h2
          className={cn(
            dark
              ? "text-xl leading-tight font-semibold text-primary-foreground laptop:max-w-80 laptop:text-h2 laptop:leading-[1.2]"
              : "text-[1.875rem] leading-none font-bold text-foreground laptop:-mt-2 laptop:text-h2 laptop:leading-[1.2] laptop:font-semibold",
          )}
        >
          {banner.title}
        </h2>
        {banner.subtitle && <p className="text-caption text-text-body laptop:-mt-2 laptop:text-copy">{banner.subtitle}</p>}
        <Link
          href={banner.cta.href}
          className={cn(
            "group/cta tap-target mt-auto inline-flex items-center gap-1.5 self-start text-[0.8125rem] font-semibold laptop:gap-3 laptop:text-lead",
            dark
              ? "text-brand-light laptop:mt-6 laptop:self-center laptop:text-primary laptop:hover:text-primary-foreground"
              : "text-primary-strong laptop:mt-0 laptop:text-primary laptop:hover:text-brand-dark",
          )}
        >
          {banner.cta.label}
          <span className="sr-only">: {banner.title}</span>
          <ArrowRightIcon aria-hidden className="size-4 transition-transform duration-300 laptop:size-5 motion-safe:group-hover/cta:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
