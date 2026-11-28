import { ArrowRightIcon, CheckIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import type { AboutContent } from "@/lib/config/about";
import { laptopSizes } from "@/lib/image-sizes";

/**
 * "We Delivered, You Enjoy Your Order." (Figma 460:40924): text column of 552
 * (heading, paragraph, checklist with 20 soft check boxes, "Shop Now →" pill
 * 192×51) and the delivery cut-out 895×606, 581 into the container. Its bottom sits
 * on the team band, so the section has no bottom padding from laptop. The Figma
 * photo runs 156 past the container; the section clips it at the viewport edge
 * (only its white background is lost at 1024–1366).
 * Below laptop: photo first, then the text and a full-width `primary-strong` pill.
 */
export function AboutDelivery({ delivery }: { delivery: AboutContent["delivery"] }) {
  return (
    <section aria-labelledby="about-delivery" className="overflow-hidden">
      <Container>
        <div className="relative flex flex-col gap-4 tablet:gap-6 laptop:block laptop:min-h-151.5">
          <Image
            src={delivery.image.url}
            alt={delivery.imageAlt}
            width={delivery.image.width / 2}
            height={delivery.image.height / 2}
            sizes={`${laptopSizes(895)}, 100vw`}
            className="aspect-[895/606] max-h-64 w-full object-contain tablet:max-h-96 laptop:absolute laptop:max-h-none laptop:top-0 laptop:left-145.25 laptop:w-223.75 laptop:max-w-none"
          />
          <div className="laptop:w-138 laptop:pt-20">
            <h2 id="about-delivery" className="text-h1 text-foreground laptop:text-display">
              {delivery.title}
            </h2>
            <p className="mt-3 text-copy text-text-subtle tablet:text-lead laptop:mt-6 laptop:max-w-134">{delivery.body}</p>
            <ul className="mt-4 flex flex-col gap-3 laptop:mt-5 laptop:gap-4">
              {delivery.checklist.map((item) => (
                <li key={item} className="flex items-start gap-2 text-copy text-text-subtle">
                  <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft text-brand-dark">
                    <CheckIcon className="size-3.25 stroke-[2.5]" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href={delivery.cta.href}
              className="group/cta press mt-6 inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-primary-strong px-6 text-copy font-semibold text-primary-strong-foreground transition-colors hover:bg-brand-dark tablet:w-auto laptop:mt-8 laptop:h-12.75 laptop:gap-4 laptop:px-10 laptop:text-lead laptop:bg-primary laptop:text-primary-foreground"
            >
              {delivery.cta.label}
              <ArrowRightIcon aria-hidden className="size-4 transition-transform duration-300 laptop:size-5 motion-safe:group-hover/cta:translate-x-1" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
