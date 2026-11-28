import Image from "next/image";
import { Container } from "@/components/shared/container";
import type { AboutContent } from "@/lib/config/about";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * About Us intro (Figma "About Us" 460:42009): H1 + paragraph, vertically centered
 * beside a 716×492 rounded photo. The Figma frame is 1364 wide (44 past the 1320
 * container), so from laptop the photo keeps its size and the text column takes the
 * rest (563 instead of 607) rather than overflowing the page at 1024.
 * Below laptop: photo first, then the text. The photo is the page's LCP image.
 */
export function AboutIntro({ intro }: { intro: AboutContent["intro"] }) {
  return (
    <Container
      as="section"
      aria-labelledby="about-title"
      className="grid gap-4 tablet:gap-6 laptop:grid-cols-[minmax(0,1fr)_44.75rem] laptop:items-center laptop:gap-x-10.25"
    >
      <div className="laptop:order-first">
        <h1 id="about-title" className="text-headline text-foreground">
          {intro.title}
        </h1>
        <p className="mt-3 text-copy text-text-subtle tablet:text-lead laptop:mt-8 laptop:text-[1.125rem] laptop:leading-[1.5]">
          {intro.body}
        </p>
      </div>
      <Image
        src={intro.image.url}
        alt={intro.imageAlt}
        width={intro.image.width / 2}
        height={intro.image.height / 2}
        preload
        sizes={`${laptopSizes(716)}, 100vw`}
        className="order-first aspect-[716/492] w-full rounded-2xl object-cover laptop:order-none laptop:rounded-lg"
      />
    </Container>
  );
}
