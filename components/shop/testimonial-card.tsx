import Image from "next/image";
import type { Testimonial } from "@/lib/config/home";
import { StarRating } from "./star-rating";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/**
 * Client Testimonials card (Figma "Testimonial Card" 424×254). Below laptop, the
 * app's compact card (designs/mobile/HomeFeed.dc.html): smaller type, a 40
 * design-px avatar. Reviewers without a photo get their initials.
 */
export function TestimonialCard({ testimonial: t }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col gap-2.5 rounded-2xl bg-card p-4 laptop:min-h-63.5 laptop:gap-4 laptop:rounded-lg laptop:p-6">
      <svg aria-hidden viewBox="0 0 32 26" className="h-5 w-6.5 fill-brand-light laptop:h-6.5 laptop:w-8">
        <path d="M0 26V14.6C0 6.9 3.4 2 10.3 0l1.6 3.3C8 5 6.3 8 6.1 12.3H12V26H0Zm20 0V14.6C20 6.9 23.4 2 30.3 0l1.6 3.3C28 5 26.3 8 26.1 12.3H32V26H20Z" transform="scale(-1,-1) translate(-32,-26)" />
      </svg>
      <blockquote className="line-clamp-4 flex-1 text-[0.8125rem] leading-[1.55] text-text-body laptop:text-copy laptop:leading-normal">
        {t.quote}
      </blockquote>
      <figcaption className="flex items-center gap-2.5 laptop:gap-3">
        {t.avatar ? (
          <Image src={t.avatar.url} alt="" width={56} height={56} className="size-10 rounded-full object-cover laptop:size-14" />
        ) : (
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-copy font-semibold text-brand-dark laptop:size-14 laptop:text-lead"
          >
            {initials(t.name)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.8125rem] font-semibold text-foreground laptop:text-lead laptop:font-medium">{t.name}</p>
          <p className="text-[0.6875rem] text-text-subtle laptop:text-copy laptop:text-muted-foreground">{t.role}</p>
        </div>
        <StarRating rating={t.rating} starClassName="size-3 laptop:size-5" />
      </figcaption>
    </figure>
  );
}
