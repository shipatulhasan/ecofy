import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import { Rail, RailItem } from "@/components/shared/rail";
import { Skeleton } from "@/components/ui/skeleton";
import type { Partner, Section, Testimonial } from "@/lib/config/home";
import { cn } from "@/lib/utils";
import { getHomeTestimonials } from "@/lib/queries/reviews";
import { TestimonialCard } from "../testimonial-card";
import { TestimonialsCarousel } from "./testimonials-carousel";

/**
 * Client Testimonials band. Cards are real reviews (getHomeTestimonials: newest
 * 4–5★, one per reviewer), topped up to 3 with the config's marked samples.
 *
 * - Laptop+: carousel with 1 / 2 / 3 cards per view, arrows in the heading.
 * - Below laptop (designs/mobile/HomeFeed.dc.html): a rail of 280 design-px cards,
 *   and the first 4 partner logos as a static row inside the band (the marquee
 *   below it is laptop+ only).
 */
export function Testimonials({
  section,
  samples,
  partners,
  className,
}: {
  section: Section;
  samples: readonly Testimonial[];
  partners: readonly Partner[];
  /** Band spacing per page (About uses the PNG's 100 above and below). */
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 bg-muted-strong py-5 laptop:block laptop:py-15", className)}>
      {/* Reveal the content, not the band, so the gray background never fades. */}
      <Container className="reveal">
        <Suspense fallback={<TestimonialsSkeleton title={section.title} />}>
          <TestimonialsContent title={section.title} samples={samples} />
        </Suspense>
      </Container>
      <ul aria-label="Our partners" className="flex items-center justify-around px-safe-gutter pt-1.5 laptop:hidden">
        {partners.slice(0, 4).map((p) => (
          <li key={p.name}>
            <Image src={p.image.url} alt={p.name} width={p.image.width / 2} height={p.image.height / 2} className="h-5 w-auto opacity-50 tablet:h-6" />
          </li>
        ))}
      </ul>
    </div>
  );
}

async function TestimonialsContent({ title, samples }: { title: string; samples: readonly Testimonial[] }) {
  await connection(); // request-time render so `next build` needs no DB; the query itself is cached
  const reviews = await getHomeTestimonials(6);
  const items: Testimonial[] = reviews.map((r) => ({
    quote: r.quote,
    name: r.name,
    role: "Customer",
    rating: r.rating,
    avatar: r.image ? { url: r.image } : null,
  }));
  items.push(...samples.slice(0, Math.max(0, 3 - items.length)));
  const cards = items.map((t, i) => <TestimonialCard key={`${t.name}-${i}`} testimonial={t} />);

  return (
    <>
      <section aria-labelledby="testimonials-app" className="flex flex-col gap-3 tablet:gap-4 laptop:hidden">
        <h2 id="testimonials-app" className="text-h3">
          {title}
        </h2>
        <Rail size="review">
          {cards.map((card, i) => (
            <RailItem key={i}>{card}</RailItem>
          ))}
        </Rail>
      </section>
      <div className="hidden laptop:block">
        <TestimonialsCarousel title={title} slides={cards} />
      </div>
    </>
  );
}

function TestimonialsSkeleton({ title }: { title: string }) {
  return (
    <div role="status" aria-label="Loading testimonials" className="flex flex-col gap-3 tablet:gap-4 laptop:gap-8">
      <h2 className="text-h3 laptop:text-h2">{title}</h2>
      <Rail size="review" laptop="grid" className="laptop:grid-cols-3 laptop:gap-6">
        {[0, 1, 2].map((i) => (
          <RailItem key={i}>
            <Skeleton className="h-44 rounded-2xl bg-card laptop:h-63.5 laptop:rounded-lg" />
          </RailItem>
        ))}
      </Rail>
    </div>
  );
}
