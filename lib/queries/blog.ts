import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { CacheTags } from "@/lib/cache-tags";
import type { Prisma } from "@/lib/generated/prisma/client";
import { imageMediaSelect, toImage } from "@/lib/catalog/images";
import { sanitizePostHtml } from "@/lib/blog/html";
import { BLOG_MAX_CUMULATIVE_PAGES, BLOG_PAGE_SIZE, postHref, type BlogFilters, type BlogSort } from "@/lib/blog-params";
import type { BlogCardData, BlogPage, BlogSidebarData, CommentPage, PostDetail, PublicComment } from "@/lib/blog/types";

/**
 * Storefront blog reads. All "use cache" + tagged `posts` (plus `post:{slug}` /
 * `post-comments:{id}`), expired by post saves, moderation and the scheduled-publish
 * cron (lib/blog/schedule.ts). Filters arrive validated (lib/validations/blog.ts).
 */

/** The one visibility rule: published, and the publish time has passed. */
function visible(): Prisma.PostWhereInput {
  return { status: "PUBLISHED", publishedAt: { lte: new Date() } };
}

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  publishedAt: true,
  commentCount: true,
  category: { select: { name: true, slug: true } },
  author: { select: { name: true } },
  coverImage: { select: imageMediaSelect },
} satisfies Prisma.PostSelect;

type CardRow = Prisma.PostGetPayload<{ select: typeof cardSelect }>;

function toCard(r: CardRow): BlogCardData {
  return {
    id: r.id,
    slug: r.slug,
    href: postHref(r.slug),
    title: r.title,
    excerpt: r.excerpt,
    date: (r.publishedAt ?? new Date()).toISOString(),
    category: r.category,
    author: r.author.name,
    comments: r.commentCount,
    image: r.coverImage ? toImage({ media: r.coverImage }, r.title) : null,
  };
}

const ORDER_BY: Record<BlogSort, Prisma.PostOrderByWithRelationInput[]> = {
  latest: [{ publishedAt: "desc" }, { id: "asc" }],
  oldest: [{ publishedAt: "asc" }, { id: "asc" }],
  comments: [{ commentCount: "desc" }, { publishedAt: "desc" }, { id: "asc" }],
};

function listWhere(f: BlogFilters): Prisma.PostWhereInput {
  return {
    ...visible(),
    ...(f.category && { category: { slug: f.category } }),
    ...(f.tag && { tags: { some: { slug: f.tag } } }),
    ...(f.q && {
      OR: [{ title: { contains: f.q, mode: "insensitive" } }, { excerpt: { contains: f.q, mode: "insensitive" } }],
    }),
  };
}

/** One page of the list (desktop pagination). React `cache` dedupes per request; "use cache" across requests. */
export function getBlogPage(filters: BlogFilters): Promise<BlogPage> {
  return loadBlogPageOnce(JSON.stringify(filters));
}
const loadBlogPageOnce = cache((json: string) => loadBlogPage(JSON.parse(json) as BlogFilters));

async function loadBlogPage(f: BlogFilters): Promise<BlogPage> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const where = listWhere(f);
  const [total, rows] = await prisma.$transaction([
    prisma.post.count({ where }),
    prisma.post.findMany({ where, orderBy: ORDER_BY[f.sort], skip: (f.page - 1) * BLOG_PAGE_SIZE, take: BLOG_PAGE_SIZE, select: cardSelect }),
  ]);
  return { posts: rows.map(toCard), total, page: f.page, totalPages: Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE)) };
}

/** Below laptop: `?page=N` shows posts 1..N (capped), Load more appends from there. */
export function getBlogPostsUpTo(filters: BlogFilters): Promise<BlogPage> {
  return loadUpToOnce(JSON.stringify(filters));
}
const loadUpToOnce = cache((json: string) => loadUpTo(JSON.parse(json) as BlogFilters));

async function loadUpTo(f: BlogFilters): Promise<BlogPage> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const pages = Math.min(f.page, BLOG_MAX_CUMULATIVE_PAGES);
  const where = listWhere(f);
  const [total, rows] = await prisma.$transaction([
    prisma.post.count({ where }),
    prisma.post.findMany({ where, orderBy: ORDER_BY[f.sort], take: pages * BLOG_PAGE_SIZE, select: cardSelect }),
  ]);
  return { posts: rows.map(toCard), total, page: pages, totalPages: Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE)) };
}

/** Sidebar widgets (both PNGs): categories + counts, popular tags, recently added, gallery. */
export async function getBlogSidebar(): Promise<BlogSidebarData> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const where = visible();
  const [categories, tags, latest] = await Promise.all([
    prisma.postCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true, slug: true, _count: { select: { posts: { where } } } },
    }),
    prisma.postTag.findMany({ select: { name: true, slug: true, _count: { select: { posts: { where } } } } }),
    prisma.post.findMany({ where, orderBy: ORDER_BY.latest, take: 8, select: cardSelect }),
  ]);
  const cards = latest.map(toCard);
  return {
    categories: categories.map((c) => ({ name: c.name, slug: c.slug, count: c._count.posts })),
    tags: tags
      .map((t) => ({ name: t.name, slug: t.slug, count: t._count.posts }))
      .filter((t) => t.count > 0)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 11),
    recent: cards.slice(0, 3),
    gallery: cards.filter((c) => c.image),
  };
}

/** Newest published posts: Home "Latest News" (3) and the RSS feed. */
export async function getLatestPosts(take: number): Promise<BlogCardData[]> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const rows = await prisma.post.findMany({ where: visible(), orderBy: ORDER_BY.latest, take, select: cardSelect });
  return rows.map(toCard);
}

/** RSS needs the text too. */
export async function getFeedPosts(take: number): Promise<(BlogCardData & { updatedAt: string })[]> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const rows = await prisma.post.findMany({ where: visible(), orderBy: ORDER_BY.latest, take, select: { ...cardSelect, updatedAt: true } });
  return rows.map((r) => ({ ...toCard(r), updatedAt: r.updatedAt.toISOString() }));
}

/** A published post, or null (draft, scheduled, unknown). */
export async function getPost(slug: string): Promise<PostDetail | null> {
  "use cache";
  cacheTag(CacheTags.post(slug), CacheTags.posts);
  cacheLife("hours");
  const r = await prisma.post.findFirst({
    where: { slug, ...visible() },
    select: {
      ...cardSelect,
      content: true,
      updatedAt: true,
      readingMinutes: true,
      seoTitle: true,
      seoDescription: true,
      categoryId: true,
      author: { select: { name: true, image: true } },
      tags: { orderBy: { name: "asc" }, select: { name: true, slug: true } },
    },
  });
  if (!r) return null;
  return {
    ...toCard(r),
    content: sanitizePostHtml(r.content),
    updatedAt: r.updatedAt.toISOString(),
    readingMinutes: r.readingMinutes,
    seoTitle: r.seoTitle,
    seoDescription: r.seoDescription,
    categoryId: r.categoryId,
    authorImage: r.author.image,
    tags: r.tags,
  };
}

/** Old slug → the post's current slug, only when that post is public. */
export async function getPostSlugRedirect(slug: string): Promise<string | null> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const r = await prisma.slugRedirect.findUnique({
    where: { kind_fromSlug: { kind: "POST", fromSlug: slug } },
    select: { post: { select: { slug: true, status: true, publishedAt: true } } },
  });
  const p = r?.post;
  return p && p.status === "PUBLISHED" && p.publishedAt && p.publishedAt <= new Date() ? p.slug : null;
}

/** Previous (older) / next (newer) post by publish date. */
export async function getAdjacentPosts(id: string, date: string): Promise<{ prev: BlogCardData | null; next: BlogCardData | null }> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const at = new Date(date);
  const [prev, next] = await Promise.all([
    prisma.post.findFirst({ where: { ...visible(), id: { not: id }, publishedAt: { lt: at } }, orderBy: [{ publishedAt: "desc" }, { id: "asc" }], select: cardSelect }),
    prisma.post.findFirst({ where: { ...visible(), id: { not: id }, publishedAt: { gt: at, lte: new Date() } }, orderBy: [{ publishedAt: "asc" }, { id: "asc" }], select: cardSelect }),
  ]);
  return { prev: prev && toCard(prev), next: next && toCard(next) };
}

/** Same category first (newest), topped up with the newest others. */
export async function getRelatedPosts(id: string, categoryId: string, take = 3): Promise<BlogCardData[]> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const same = await prisma.post.findMany({ where: { ...visible(), id: { not: id }, categoryId }, orderBy: ORDER_BY.latest, take, select: cardSelect });
  const fill =
    same.length < take
      ? await prisma.post.findMany({
          where: { ...visible(), id: { notIn: [id, ...same.map((p) => p.id)] } },
          orderBy: ORDER_BY.latest,
          take: take - same.length,
          select: cardSelect,
        })
      : [];
  return [...same, ...fill].map(toCard);
}

/** generateStaticParams, sitemap. */
export async function getPublishedPostSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache";
  cacheTag(CacheTags.posts);
  cacheLife("hours");
  const rows = await prisma.post.findMany({ where: visible(), orderBy: ORDER_BY.latest, select: { slug: true, updatedAt: true } });
  return rows.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt.toISOString() }));
}

export const COMMENTS_PAGE_SIZE = 5;

/** Approved top-level comments, newest first, each with its approved replies (oldest first). No emails. */
export async function getPostComments(postId: string, page = 1): Promise<CommentPage> {
  "use cache";
  cacheTag(CacheTags.postComments(postId), CacheTags.posts);
  cacheLife("hours");
  const where: Prisma.PostCommentWhereInput = { postId, status: "APPROVED", parentId: null };
  const [total, rows] = await prisma.$transaction([
    prisma.postComment.count({ where }),
    prisma.postComment.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * COMMENTS_PAGE_SIZE,
      take: COMMENTS_PAGE_SIZE,
      select: {
        id: true,
        name: true,
        body: true,
        createdAt: true,
        replies: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "asc" },
          select: { id: true, name: true, body: true, createdAt: true },
        },
      },
    }),
  ]);
  const comments: PublicComment[] = rows.map((c) => ({
    id: c.id,
    name: c.name,
    body: c.body,
    date: c.createdAt.toISOString(),
    replies: c.replies.map((r) => ({ id: r.id, name: r.name, body: r.body, date: r.createdAt.toISOString() })),
  }));
  return { comments, page, total, hasMore: page * COMMENTS_PAGE_SIZE < total };
}
