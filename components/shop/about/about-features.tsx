import {
  HeadsetIcon,
  LeafIcon,
  PackageIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { Container } from "@/components/shared/container";
import type { AboutContent, AboutFeatureIcon } from "@/lib/config/about";
import { laptopSizes } from "@/lib/image-sizes";

const icons: Record<AboutFeatureIcon, LucideIcon> = {
  leaf: LeafIcon,
  support: HeadsetIcon,
  feedback: SparklesIcon,
  payment: ShoppingBagIcon,
  shipping: TruckIcon,
  package: PackageIcon,
};

/**
 * "100% Trusted Organic Food Store" band (Figma "About ME" 604:20512, 1920×685).
 *
 * - Laptop+: full-bleed band. The farmer photo (it fades to white on its right) is
 *   pinned to the container: its right edge sits 660 design-px into the container
 *   (x 960 on the 1920 frame), so it lines up at every laptop width and bleeds off
 *   the left edge. Text column from 672 in: heading, paragraph, then 6 features in
 *   2 columns of 312 (72 soft disc + 40 icon), 24 apart.
 * - Below laptop: photo card first, then the heading and the features as compact
 *   rows (1 column on mobile, 2 on tablet).
 */
export function AboutFeatures({ trust }: { trust: AboutContent["trust"] }) {
  return (
    <section aria-labelledby="about-trust" className="relative overflow-hidden">
      <Container>
        <div className="relative flex flex-col gap-4 tablet:gap-6 laptop:block laptop:pt-20 laptop:pb-22.75 laptop:pl-168">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl tablet:aspect-[16/9] laptop:absolute laptop:inset-y-0 laptop:right-[calc(100%-41.25rem)] laptop:aspect-auto laptop:w-240 laptop:rounded-none">
            <Image
              src={trust.image.url}
              alt=""
              fill
              sizes={`${laptopSizes(960)}, 100vw`}
              className="object-cover object-[30%_center] laptop:object-right"
            />
          </div>
          <div className="laptop:max-w-142.5">
            <h2 id="about-trust" className="text-headline text-brand-ink">
              {trust.title}
            </h2>
            <p className="mt-3 text-copy text-muted-foreground tablet:text-lead laptop:mt-5">{trust.body}</p>
          </div>
          <ul className="grid gap-3 tablet:grid-cols-2 laptop:mt-6 laptop:grid-cols-[19.5rem_19.5rem] laptop:gap-6">
            {trust.features.map((f, i) => {
              const Icon = icons[f.icon];
              return (
                <li key={`${f.title}-${i}`} className="flex items-center gap-3 laptop:gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary laptop:size-18">
                    <Icon aria-hidden className="size-5 stroke-[1.5] laptop:size-9" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-copy font-medium text-foreground laptop:text-[1.125rem] laptop:leading-[1.5]">{f.title}</h3>
                    <p className="text-caption text-muted-foreground laptop:mt-2 laptop:text-copy">{f.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
