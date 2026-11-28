import { Rail, RailItem } from "@/components/shared/rail";
import type { NewsPost, Section } from "@/lib/config/home";
import { BlogCard } from "../blog-card";
import { SectionHeading } from "../section-heading";

/**
 * Latest News: 3 blog cards. A rail of 252 design-px cards below laptop (18rem on
 * tablet, heading left-aligned as in the app design), 3 columns with a centred
 * heading from laptop.
 */
export function LatestNews({ section, posts }: { section: Section; posts: readonly NewsPost[] }) {
  return (
    <section aria-labelledby="latest-news" className="reveal flex flex-col gap-3 tablet:gap-4 laptop:gap-8">
      <SectionHeading id="latest-news" section={section} align="center" className="justify-between text-left laptop:justify-center laptop:text-center" />
      <Rail size="card" laptop="grid" className="laptop:grid-cols-3 laptop:gap-6">
        {posts.map((p) => (
          <RailItem key={p.title}>
            <BlogCard post={p} />
          </RailItem>
        ))}
      </Rail>
    </section>
  );
}
