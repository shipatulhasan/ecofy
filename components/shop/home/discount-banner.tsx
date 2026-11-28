import { ArrowRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { HomeContent } from "@/lib/config/home";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * "SUMMER SALE 37% OFF" banner.
 * - Laptop+: 1320×358, copy on the dark right side of the photo.
 * - Below laptop (designs/mobile/HomeFeed.dc.html): a dark card, the photo as a
 *   132 design-px strip on the left and the copy + a green pill on the right.
 */
export function DiscountBanner({ banner }: { banner: HomeContent["discount"] }) {
  return (
    <section
      aria-labelledby="discount-title"
      className="group/banner reveal relative isolate flex min-h-42 overflow-hidden rounded-[1.25rem] bg-footer laptop:block laptop:aspect-[1320/358] laptop:min-h-0 laptop:rounded-lg"
    >
      <div className="relative w-33 shrink-0 tablet:w-56 laptop:absolute laptop:inset-0 laptop:-z-10 laptop:w-auto">
        <Image
          src={banner.image.url}
          alt=""
          fill
          sizes={`${laptopSizes(1320)}, (width >= 48rem) 224px, 132px`}
          className="object-cover object-[20%_center] transition-[scale] duration-700 ease-out laptop:object-center motion-safe:laptop:group-hover/banner:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-1 p-4 tablet:p-6 laptop:ml-[62.5%] laptop:h-full laptop:gap-4 laptop:p-0 laptop:pr-10">
        <p className="text-[0.625rem] font-semibold tracking-wider text-primary-foreground/80 uppercase laptop:text-copy laptop:font-medium laptop:tracking-wide laptop:text-primary-foreground">
          {banner.eyebrow}
        </p>
        <h2
          id="discount-title"
          className="text-[1.75rem] leading-[1.1] font-bold text-warning laptop:text-display laptop:leading-[1.2] laptop:font-semibold laptop:text-primary-foreground"
        >
          <span className="text-warning">{banner.highlight}</span>{" "}
          <span className="laptop:font-normal">{banner.title}</span>
        </h2>
        <p className="text-[0.6875rem] leading-normal text-primary-foreground/85 laptop:max-w-100 laptop:text-lead laptop:text-primary-foreground/70">
          {banner.description}
        </p>
        <Link
          href={banner.cta.href}
          className="group/cta mt-1.5 inline-flex h-9 items-center gap-1.5 self-start rounded-full bg-primary px-3.5 text-caption font-semibold text-on-primary transition-colors laptop:mt-2 laptop:h-12.75 laptop:gap-4 laptop:px-10 laptop:text-lead laptop:text-primary-foreground laptop:hover:bg-brand-dark"
        >
          {banner.cta.label}
          <ArrowRightIcon aria-hidden className="size-3.5 transition-transform duration-300 laptop:size-5 motion-safe:group-hover/cta:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
