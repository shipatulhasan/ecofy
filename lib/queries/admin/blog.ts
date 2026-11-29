import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { MediaItem } from "@/lib/admin/media";
import {
  COMMENT_STATUS_PARAMS,
  COMMENTS_PER_PAGE,
  POST_STATUS_PARAMS,
  POSTS_PER_PAGE,
  type CommentListParams,
  type PostListParams,
} from "@/lib/admin/blog/params";
import { requirePermission } from "@/lib/auth-guards";
import { toImage, imageMediaSelect, type ImageData } from "@/lib/catalog/images";
import type { PostFormValues, PostStatusValue } from "@/lib/validations/admin-blog";
import { mediaItem } from "./products";

/**
 * Admin Blog reads (request-time, not cached: always the live state). Each one
 * checks `blog:read` itself; the pages also gate on it.
 */

export type AdminPostRow = {
  id: string;
  title: string;
  slug: string;
  status: PostStatusValue;
  /** Publish (or scheduled) time, ISO. */
  publishedAt: string | null;
  updatedAt: string;
  category: { name: string; slug: string };
  author: string;
  image: ImageData | null;
  comments: number;
  pendingComments: number;
};

export type AdminPostPage = { rows: AdminPostRow[]; total: number; page: number; pages: number };

export async function listAdminPosts(p: PostListParams): Promise<AdminPostPage> {
  await requirePermission("blog:read");
  const where: Prisma.PostWhereInput = {
    ...(p.status && { status: POST_STATUS_PARAMS[p.status] }),
    ...(p.category && { category: { slug: p.category } }),
    ...(p.q && { OR: [{ title: { contains: p.q, mode: "insensitive" } }, { slug: { contains: p.q, mode: "insensitive" } }] }),
  };
  const [total, rows] = await prisma.$transaction([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      // Newest activity first: scheduled / published by date, drafts by last edit.
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      skip: (p.page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
        commentCount: true,
        category: { select: { name: true, slug: true } },
        author: { select: { name: true } },
        coverImage: { select: imageMediaSelect },
        _count: { select: { comments: { where: { status: "PENDING" } } } },
      },
    }),
  ]);
  return {
    total,
    page: p.page,
    pages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)),
    rows: rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      status: r.status,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      updatedAt: r.updatedAt.toISOString(),
      category: r.category,
      author: r.author.name,
      image: r.coverImage ? toImage({ media: r.coverImage }, r.title) : null,
      comments: r.commentCount,
      pendingComments: r._count.comments,
    })),
  };
}

export type PostFormOptions = { categories: { id: string; name: string; slug: string }[]; tags: string[] };

export async function getPostFormOptions(): Promise<PostFormOptions> {
  await requirePermission("blog:read");
  const [categories, tags] = await Promise.all([
    prisma.postCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, slug: true } }),
    prisma.postTag.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);
  return { categories, tags: tags.map((t) => t.name) };
}

export type AdminPostForm = {
  values: PostFormValues;
  cover: MediaItem | null;
  updatedAt: string;
  author: string;
  /** Live on the storefront right now (for "View on store"). */
  live: boolean;
};

export async function getAdminPost(id: string): Promise<AdminPostForm | null> {
  await requirePermission("blog:read");
  const p = await prisma.post.findUnique({
    where: { id },
    include: { coverImage: true, tags: { orderBy: { name: "asc" }, select: { name: true } }, author: { select: { name: true } } },
  });
  if (!p) return null;
  return {
    updatedAt: p.updatedAt.toISOString(),
    author: p.author.name,
    live: p.status === "PUBLISHED" && !!p.publishedAt && p.publishedAt <= new Date(),
    cover: p.coverImage ? mediaItem(p.coverImage) : null,
    values: {
      id: p.id,
      status: p.status,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content,
      coverImageId: p.coverImageId,
      coverAlt: p.coverImage?.alt ?? "",
      categoryId: p.categoryId,
      tags: p.tags.map((t) => t.name),
      publishedAt: p.publishedAt?.toISOString() ?? null,
      seoTitle: p.seoTitle ?? "",
      seoDescription: p.seoDescription ?? "",
    },
  };
}

// ── comments ──

export type AdminCommentRow = {
  id: string;
  name: string;
  email: string;
  body: string;
  status: "PENDING" | "APPROVED" | "SPAM";
  createdAt: string;
  ip: string | null;
  post: { id: string; title: string; slug: string };
  /** Set on replies. */
  parent: { id: string; name: string } | null;
  /** Top-level and approved: staff can reply. */
  canReply: boolean;
};

export type AdminCommentPage = {
  rows: AdminCommentRow[];
  total: number;
  page: number;
  pages: number;
  counts: Record<"pending" | "approved" | "spam" | "all", number>;
};

export async function listAdminComments(p: CommentListParams): Promise<AdminCommentPage> {
  await requirePermission("blog:read");
  const search: Prisma.PostCommentWhereInput = p.q
    ? {
        OR: [
          { name: { contains: p.q, mode: "insensitive" } },
          { email: { contains: p.q, mode: "insensitive" } },
          { body: { contains: p.q, mode: "insensitive" } },
          { post: { title: { contains: p.q, mode: "insensitive" } } },
        ],
      }
    : {};
  const where: Prisma.PostCommentWhereInput = { ...search, ...(p.status !== "all" && { status: COMMENT_STATUS_PARAMS[p.status] }) };
  const [total, rows, grouped] = await prisma.$transaction([
    prisma.postComment.count({ where }),
    prisma.postComment.findMany({
      where,
      // The queue reads oldest first (first in, first moderated); the other tabs newest first.
      orderBy: [{ createdAt: p.status === "pending" ? "asc" : "desc" }, { id: "asc" }],
      skip: (p.page - 1) * COMMENTS_PER_PAGE,
      take: COMMENTS_PER_PAGE,
      select: {
        id: true,
        name: true,
        email: true,
        body: true,
        status: true,
        createdAt: true,
        ip: true,
        parentId: true,
        post: { select: { id: true, title: true, slug: true } },
        parent: { select: { id: true, name: true } },
      },
    }),
    prisma.postComment.groupBy({ by: ["status"], where: search, orderBy: { status: "asc" }, _count: { _all: true } }),
  ]);
  const n = (s: string) => {
    const g = grouped.find((x) => x.status === s);
    return typeof g?._count === "object" ? (g._count._all ?? 0) : 0;
  };
  const counts = { pending: n("PENDING"), approved: n("APPROVED"), spam: n("SPAM"), all: 0 };
  counts.all = counts.pending + counts.approved + counts.spam;
  return {
    total,
    page: p.page,
    pages: Math.max(1, Math.ceil(total / COMMENTS_PER_PAGE)),
    counts,
    rows: rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      body: r.body,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
      ip: r.ip,
      post: r.post,
      parent: r.parent,
      canReply: !r.parentId && r.status === "APPROVED",
    })),
  };
}
