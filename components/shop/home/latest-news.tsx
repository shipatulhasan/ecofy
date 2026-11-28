import { connection } from "next/server";
import { Suspense } from "react";
import { Rail, RailItem } from "@/components/shared/rail";
import type { Section } from "@/lib/config/home";
import { getLatestPosts } from "@/lib/queries/blog";
import { BlogCard, BlogCardSkeleton } from "../blog-card";
import { SectionHeading } from "../section-heading";

/**
 * Latest News: the 3 newest published posts (same cached query as the blog, tag
 * `posts`, so publishing a post updates it). A rail of 252 design-px cards below
 * laptop (18rem on tablet, heading left-aligned as in the app design), 3 columns
 * with a centred heading from laptop. Hidden when there are no posts yet.
 */
export function LatestNews({ section }: { section: Section }) {
  return (
    <Suspense fallback={<LatestNewsFrame section={section} skeleton />}>
      <LatestNewsPosts section={section} />
    </Suspense>
  );
}

async function LatestNewsPosts({ section }: { section: Section }) {
  await connection(); // request-time render so `next build` needs no DB; the query itself is cached
  const posts = await getLatestPosts(3);
  if (posts.length === 0) return null;
  return (
    <LatestNewsFrame section={section}>
      {posts.map((p) => (
        <RailItem key={p.id}>
          <BlogCard post={p} />
        </RailItem>
      ))}
    </LatestNewsFrame>
  );
}

function LatestNewsFrame({ section, skeleton, children }: { section: Section; skeleton?: boolean; children?: React.ReactNode }) {
  return (
    <section aria-labelledby="latest-news" className="reveal flex flex-col gap-3 tablet:gap-4 laptop:gap-8">
      <SectionHeading id="latest-news" section={section} align="center" className="justify-between text-left laptop:justify-center laptop:text-center" />
      <Rail size="card" laptop="grid" className="laptop:grid-cols-3 laptop:gap-6">
        {skeleton
          ? Array.from({ length: 3 }, (_, i) => (
              <RailItem key={i}>
                <BlogCardSkeleton />
              </RailItem>
            ))
          : children}
      </Rail>
    </section>
  );
}
