import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";
import { CacheTags } from "@/lib/cache-tags";
import { REVIEWS_PAGE_SIZE } from "@/lib/config/product";

/**
 * PDP → Customer Feedback. Public data only (reviewer name + avatar), cached per
 * product and tagged `reviews:{productId}`; submitReview() calls updateTag() on it.
 */
export type ReviewData = {
  id: string;
  name: string;
  image: string | null;
  rating: number;
  body: string;
  /** ISO */
  createdAt: string;
};

export type ReviewPage = { items: ReviewData[]; hasMore: boolean };

export type ReviewStats = { average: number; count: number };

export async function getReviewStats(productId: string): Promise<ReviewStats> {
  "use cache";
  cacheTag(CacheTags.reviews(productId));
  cacheLife("hours");

  const agg = await prisma.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: true,
  });
  return { average: Math.round((agg._avg.rating ?? 0) * 10) / 10, count: agg._count };
}

/**
 * Newest first. `pages` > 1 returns pages 1..pages in one list (the server-rendered
 * `?rpage=N` state, so a shared/crawled link shows everything loaded so far).
 */
export async function getReviews(productId: string, page = 1, pages = 1): Promise<ReviewPage> {
  "use cache";
  cacheTag(CacheTags.reviews(productId));
  cacheLife("hours");

  const take = REVIEWS_PAGE_SIZE * pages;
  const rows = await prisma.review.findMany({
    where: { productId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * REVIEWS_PAGE_SIZE,
    take: take + 1, // one extra row tells whether there's another page
    select: {
      id: true,
      rating: true,
      body: true,
      createdAt: true,
      user: { select: { name: true, image: true } },
    },
  });
  return {
    items: rows.slice(0, take).map(toReviewData),
    hasMore: rows.length > take,
  };
}

export function toReviewData(r: {
  id: string;
  rating: number;
  body: string;
  createdAt: Date;
  user: { name: string; image: string | null };
}): ReviewData {
  return {
    id: r.id,
    name: r.user.name,
    image: r.user.image,
    rating: r.rating,
    body: r.body,
    createdAt: r.createdAt.toISOString(),
  };
}

/** Home "Client Testimonials" card data (public: reviewer name + avatar only). */
export type HomeTestimonial = { id: string; quote: string; name: string; rating: number; image: string | null };

/**
 * Home "Client Testimonials": the newest 4–5★ reviews with something to say
 * (40+ characters), one per reviewer. Cached, tag `home-reviews` (submitReview()
 * expires it). Callers top up from config samples when there are fewer than 3.
 */
export async function getHomeTestimonials(limit = 6): Promise<HomeTestimonial[]> {
  "use cache";
  cacheTag(CacheTags.homeReviews);
  cacheLife("hours");

  const rows = await prisma.review.findMany({
    where: { rating: { gte: 4 }, user: { deactivatedAt: null } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 60,
    select: { id: true, rating: true, body: true, userId: true, user: { select: { name: true, image: true } } },
  });
  const seen = new Set<string>();
  const out: HomeTestimonial[] = [];
  for (const r of rows) {
    const quote = r.body.trim();
    if (quote.length < 40 || seen.has(r.userId)) continue;
    seen.add(r.userId);
    out.push({ id: r.id, quote, name: r.user.name, rating: r.rating, image: r.user.image });
    if (out.length === limit) break;
  }
  return out;
}
