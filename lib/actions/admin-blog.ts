"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { slugify } from "@/lib/admin/products/rules";
import { logAudit } from "@/lib/audit";
import { inlineImageSrcs, postHtmlToText, readingMinutes, sanitizePostHtml } from "@/lib/blog/html";
import { CacheTags } from "@/lib/cache-tags";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { MEDIA_UNUSED } from "@/lib/media/usage";
import { publicUrl, storage, storageKeys } from "@/lib/storage";
import {
  bulkPostStatusSchema,
  checkPostSlugSchema,
  inlinePostCategorySchema,
  moderateCommentsSchema,
  postFormSchema,
  postIdsSchema,
  replyCommentSchema,
  type PostFormData,
} from "@/lib/validations/admin-blog";
import { ActionError, type ActionResult } from "./result";
import { runAdminAction } from "./safe-action";

/**
 * Admin Blog mutations (/admin/blog). Every action re-checks `blog:write`
 * (runAdminAction), writes an AuditLog row in the same transaction, and expires
 * the storefront's blog tags with updateTag() (read-your-own-writes): `posts`
 * (list, sidebar, Home Latest News, RSS, sitemap) and `post:{slug}` for each
 * old and new slug, plus `post-comments:{id}` / `comment-queue` for moderation.
 */

type Tx = Prisma.TransactionClient;
const FIX_FIELDS = "Please fix the highlighted fields.";

function invalidatePosts(slugs: (string | null | undefined)[]) {
  updateTag(CacheTags.posts);
  for (const s of new Set(slugs)) if (s) updateTag(CacheTags.post(s));
}

const snapshotSelect = {
  id: true,
  title: true,
  slug: true,
  status: true,
  publishedAt: true,
  excerpt: true,
  categoryId: true,
  coverImageId: true,
  seoTitle: true,
  seoDescription: true,
  readingMinutes: true,
  authorId: true,
  tags: { orderBy: { name: "asc" }, select: { name: true } },
} satisfies Prisma.PostSelect;
type Snapshot = Prisma.PostGetPayload<{ select: typeof snapshotSelect }>;

/** AuditLog JSON: the post without its (large) HTML body. */
const auditJson = (s: Snapshot | null): Prisma.InputJsonValue | null =>
  s ? (JSON.parse(JSON.stringify({ ...s, tags: s.tags.map((t) => t.name) })) as Prisma.InputJsonValue) : null;

/**
 * When the post goes live (`publishedAt`), per status:
 * - SCHEDULED: the chosen time, which must be in the future (the cron publishes it).
 * - PUBLISHED: a chosen past time (backdating), else the original publish time when
 *   it was already published, else now. A future time is refused (use Schedule).
 * - DRAFT: keeps whatever was there (not public either way).
 */
function publishTime(data: PostFormData, before: Snapshot | null, now = new Date()): Date | null {
  const chosen = data.publishedAt ? new Date(data.publishedAt) : null;
  if (data.status === "SCHEDULED") {
    if (!chosen || chosen.getTime() <= now.getTime() + 60_000) {
      throw new ActionError(FIX_FIELDS, { publishedAt: ["Pick a time at least a minute from now, or publish now."] });
    }
    return chosen;
  }
  if (data.status === "PUBLISHED") {
    if (chosen && chosen > now) throw new ActionError(FIX_FIELDS, { publishedAt: ["That's in the future. Use Schedule instead."] });
    if (chosen) return chosen;
    if (before?.status === "PUBLISHED" && before.publishedAt) return before.publishedAt;
    return now;
  }
  return chosen ?? before?.publishedAt ?? null;
}

// ───────────────────────────── save ─────────────────────────────

/**
 * Add / Edit Post → Save draft / Schedule / Publish. Re-validates the form schema,
 * sanitizes the HTML (and computes reading time), checks the slug, moves a freshly
 * uploaded cover into posts/{id}/, syncs tags (created on the fly) and the inline
 * images (Post.contentMedia, so media cleanup keeps them), and leaves a SlugRedirect
 * when the slug changes so the old URL 308s.
 */
export async function savePost(input: unknown): Promise<ActionResult<{ id: string; slug: string; status: string; publishedAt: string | null }>> {
  return runAdminAction("blog:write", postFormSchema, input, async (data, actor) => {
    const before = data.id ? await prisma.post.findUnique({ where: { id: data.id }, select: snapshotSelect }) : null;
    if (data.id && !before) throw new ActionError("This post no longer exists.");

    const [slugTaken, category, cover] = await Promise.all([
      prisma.post.findFirst({ where: { slug: data.slug, ...(data.id && { id: { not: data.id } }) }, select: { id: true } }),
      prisma.postCategory.findUnique({ where: { id: data.categoryId }, select: { id: true } }),
      data.coverImageId ? prisma.media.findUnique({ where: { id: data.coverImageId }, select: { id: true, key: true } }) : null,
    ]);
    const errors: Record<string, string[]> = {};
    if (slugTaken) errors.slug = [`Another post uses this slug. Try “${await freePostSlug(data.slug)}”.`];
    if (!category) errors.categoryId = ["That category no longer exists"];
    if (data.coverImageId && !cover) errors.coverImageId = ["That image was deleted. Pick another one."];
    if (Object.keys(errors).length) throw new ActionError(FIX_FIELDS, errors);

    const publishedAt = publishTime(data, before);
    const content = sanitizePostHtml(data.content);
    const excerpt = data.excerpt || postHtmlToText(content).slice(0, 200).replace(/\s+\S*$/, "…");
    const postId = data.id ?? randomUUID();

    // Inline images are library uploads (stable URLs); link the ones the HTML uses.
    const srcs = inlineImageSrcs(content);
    const inline = srcs.length ? await prisma.media.findMany({ where: { url: { in: srcs } }, select: { id: true } }) : [];

    // A new cover upload lives in tmp/: copy it into the post's folder first (S3 isn't transactional).
    const move = cover && storageKeys.isTmp(cover.key) ? { id: cover.id, from: cover.key, to: storageKeys.post(postId, randomUUID(), cover.key.split(".").pop()!) } : null;
    if (move) await storage.copy(move.from, move.to);

    let after: Snapshot;
    try {
      after = await prisma.$transaction(async (tx) => {
        if (move) await tx.media.update({ where: { id: move.id }, data: { key: move.to, url: publicUrl(move.to) } });
        if (cover) await tx.media.update({ where: { id: cover.id }, data: { alt: data.coverAlt || data.title } });
        const tagIds = await upsertTags(tx, data.tags);
        const fields = {
          title: data.title,
          slug: data.slug,
          excerpt,
          content,
          coverImageId: data.coverImageId,
          status: data.status,
          publishedAt,
          categoryId: data.categoryId,
          seoTitle: data.seoTitle || null,
          seoDescription: data.seoDescription || null,
          readingMinutes: readingMinutes(content),
          tags: { set: tagIds.map((id) => ({ id })) },
          contentMedia: { set: inline.map((m) => ({ id: m.id })) },
        };
        if (before) await tx.post.update({ where: { id: postId }, data: fields });
        else await tx.post.create({ data: { ...fields, id: postId, authorId: actor.id, tags: { connect: tagIds.map((id) => ({ id })) }, contentMedia: { connect: inline.map((m) => ({ id: m.id })) } } });

        // Slug change: the old URL keeps working (308). The new slug can't stay a redirect.
        await tx.slugRedirect.deleteMany({ where: { kind: "POST", fromSlug: data.slug } });
        if (before && before.slug !== data.slug) {
          await tx.slugRedirect.upsert({
            where: { kind_fromSlug: { kind: "POST", fromSlug: before.slug } },
            create: { kind: "POST", fromSlug: before.slug, postId },
            update: { postId },
          });
        }
        const row = await tx.post.findUniqueOrThrow({ where: { id: postId }, select: snapshotSelect });
        await logAudit(
          { actorId: actor.id, action: before ? "post.update" : "post.create", entity: "Post", entityId: postId, before: auditJson(before), after: auditJson(row) },
          tx,
        );
        return row;
      });
    } catch (err) {
      if (move) await storage.delete([move.to]).catch(() => {});
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        throw new ActionError(FIX_FIELDS, { slug: ["That slug was just taken. Change it and save again."] });
      }
      throw err;
    }
    if (move) await storage.delete([move.from]).catch((e) => console.error("[blog] tmp cleanup", e));

    invalidatePosts([before?.slug, after.slug]);
    return { id: after.id, slug: after.slug, status: after.status, publishedAt: after.publishedAt?.toISOString() ?? null };
  });
}

/** Tag names → PostTag ids, creating missing tags (matched by slug, so "Low fat" = "low-fat"). */
async function upsertTags(tx: Tx, names: string[]): Promise<string[]> {
  const bySlug = new Map<string, string>();
  for (const n of names) {
    const slug = slugify(n);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, n.trim());
  }
  const ids: string[] = [];
  for (const [slug, name] of bySlug) {
    const tag = await tx.postTag.upsert({ where: { slug }, create: { name, slug }, update: {}, select: { id: true } });
    ids.push(tag.id);
  }
  return ids;
}

async function freePostSlug(base: string): Promise<string> {
  const rows = await prisma.post.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } });
  const used = new Set(rows.map((r) => r.slug));
  if (!used.has(base)) return base;
  for (let n = 2; ; n++) if (!used.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** Slug field blur: is it free? (Saving re-checks.) */
export async function checkPostSlug(input: unknown): Promise<ActionResult<{ available: boolean; suggestion: string }>> {
  return runAdminAction("blog:write", checkPostSlugSchema, input, async ({ slug, excludeId }) => {
    const taken = await prisma.post.findFirst({ where: { slug, ...(excludeId && { id: { not: excludeId } }) }, select: { id: true } });
    return { available: !taken, suggestion: taken ? await freePostSlug(slug) : slug };
  });
}

// ───────────────────────────── list actions ─────────────────────────────

/**
 * Blog Posts bulk / row: Publish or Unpublish (→ draft). Publishing needs a cover and
 * content; it goes live now unless it already had a past publish time. Scheduled
 * posts published from here go live now.
 */
export async function bulkSetPostStatus(input: unknown): Promise<ActionResult<{ updated: number }>> {
  return runAdminAction("blog:write", bulkPostStatusSchema, input, async ({ ids, status }, actor) => {
    const rows = await prisma.post.findMany({
      where: { id: { in: ids } },
      select: { id: true, slug: true, title: true, status: true, publishedAt: true, coverImageId: true, content: true },
    });
    const now = new Date();
    if (status === "PUBLISHED") {
      const blocked = rows.filter((r) => !r.coverImageId || !postHtmlToText(r.content));
      if (blocked.length) throw new ActionError(`Add a cover image and content before publishing: ${blocked.map((b) => b.title).join(", ")}`);
    }
    const updated = await prisma.$transaction(async (tx) => {
      for (const r of rows) {
        const publishedAt = status === "PUBLISHED" ? (r.publishedAt && r.publishedAt <= now ? r.publishedAt : now) : r.publishedAt;
        await tx.post.update({ where: { id: r.id }, data: { status, publishedAt } });
      }
      await logAudit(
        {
          actorId: actor.id,
          action: "post.bulk_status",
          entity: "Post",
          before: rows.map((r) => ({ id: r.id, status: r.status, publishedAt: r.publishedAt?.toISOString() ?? null })),
          after: { ids: rows.map((r) => r.id), status },
        },
        tx,
      );
      return rows.length;
    });
    invalidatePosts(rows.map((r) => r.slug));
    return { updated };
  });
}

/**
 * Blog Posts → Delete (row or bulk). Deleted for good with their comments and slug
 * redirects. Covers uploaded for the post (posts/ folder) go too when nothing else
 * uses them; library images (media/) stay in Product Media.
 */
export async function deletePosts(input: unknown): Promise<ActionResult<{ deleted: number }>> {
  return runAdminAction("blog:write", postIdsSchema, input, async ({ ids }, actor) => {
    const rows = await prisma.post.findMany({ where: { id: { in: ids } }, select: { id: true, slug: true, title: true, status: true, coverImageId: true } });
    const keys = await prisma.$transaction(async (tx) => {
      await tx.post.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
      const coverIds = rows.map((r) => r.coverImageId).filter((x): x is string => Boolean(x));
      const orphans = await tx.media.findMany({
        where: { id: { in: coverIds }, key: { startsWith: "posts/" }, ...MEDIA_UNUSED },
        select: { id: true, key: true },
      });
      await tx.media.deleteMany({ where: { id: { in: orphans.map((o) => o.id) } } });
      await logAudit(
        { actorId: actor.id, action: "post.delete", entity: "Post", before: rows.map((r) => ({ id: r.id, slug: r.slug, title: r.title, status: r.status })) },
        tx,
      );
      return orphans.map((o) => o.key);
    });
    await storage.delete(keys).catch((e) => console.error("[blog] media cleanup", e));
    invalidatePosts(rows.map((r) => r.slug));
    updateTag(CacheTags.commentQueue);
    return { deleted: rows.length };
  });
}

/** Post form → "+ Add category" inline. */
export async function createPostCategoryInline(input: unknown): Promise<ActionResult<{ id: string; name: string }>> {
  return runAdminAction("blog:write", inlinePostCategorySchema, input, async ({ name }, actor) => {
    const base = slugify(name) || "category";
    const row = await prisma.$transaction(async (tx) => {
      const existing = await tx.postCategory.findFirst({ where: { name: { equals: name, mode: "insensitive" } }, select: { id: true, name: true } });
      if (existing) return existing;
      const taken = new Set((await tx.postCategory.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((t) => t.slug));
      let slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      const last = await tx.postCategory.aggregate({ _max: { sortOrder: true } });
      const created = await tx.postCategory.create({ data: { name, slug, sortOrder: (last._max.sortOrder ?? 0) + 1 }, select: { id: true, name: true } });
      await logAudit({ actorId: actor.id, action: "post_category.create", entity: "PostCategory", entityId: created.id, after: { name, slug } }, tx);
      return created;
    });
    updateTag(CacheTags.posts); // sidebar category list
    return row;
  });
}

// ───────────────────────────── comments ─────────────────────────────

/** Post.commentCount = its APPROVED comments (replies included), as the storefront shows. */
async function syncCommentCounts(tx: Tx, postIds: string[]) {
  for (const id of new Set(postIds)) {
    const n = await tx.postComment.count({ where: { postId: id, status: "APPROVED" } });
    await tx.post.update({ where: { id }, data: { commentCount: n } });
  }
}

function invalidateComments(posts: { id: string; slug: string }[]) {
  updateTag(CacheTags.commentQueue);
  updateTag(CacheTags.posts); // comment counts on cards
  for (const p of posts) {
    updateTag(CacheTags.postComments(p.id));
    updateTag(CacheTags.post(p.slug));
  }
}

/** Comments: Approve / Mark as spam / Back to pending / Delete (row or bulk). */
export async function moderateComments(input: unknown): Promise<ActionResult<{ updated: number }>> {
  return runAdminAction("blog:write", moderateCommentsSchema, input, async ({ ids, action }, actor) => {
    const rows = await prisma.postComment.findMany({
      where: { id: { in: ids } },
      select: { id: true, status: true, postId: true, post: { select: { id: true, slug: true } } },
    });
    const updated = await prisma.$transaction(async (tx) => {
      const where = { id: { in: rows.map((r) => r.id) } };
      const res =
        action === "delete"
          ? await tx.postComment.deleteMany({ where }) // replies cascade
          : await tx.postComment.updateMany({ where, data: { status: action === "approve" ? "APPROVED" : action === "spam" ? "SPAM" : "PENDING" } });
      await syncCommentCounts(tx, rows.map((r) => r.postId));
      await logAudit(
        {
          actorId: actor.id,
          action: `comment.${action}`,
          entity: "PostComment",
          before: rows.map((r) => ({ id: r.id, status: r.status, postId: r.postId })),
          after: { ids: rows.map((r) => r.id), action },
        },
        tx,
      );
      return res.count;
    });
    invalidateComments([...new Map(rows.map((r) => [r.post.id, r.post])).values()]);
    return { updated };
  });
}

/** Staff reply under an approved top-level comment: published at once, as the staff member. */
export async function replyToComment(input: unknown): Promise<ActionResult<{ id: string }>> {
  return runAdminAction("blog:write", replyCommentSchema, input, async ({ parentId, body }, actor) => {
    const parent = await prisma.postComment.findUnique({
      where: { id: parentId },
      select: { id: true, parentId: true, status: true, post: { select: { id: true, slug: true } } },
    });
    if (!parent || parent.parentId || parent.status !== "APPROVED") throw new ActionError("You can only reply to an approved top-level comment.");
    const reply = await prisma.$transaction(async (tx) => {
      const row = await tx.postComment.create({
        data: { postId: parent.post.id, parentId: parent.id, name: actor.name, email: actor.email, body, status: "APPROVED" },
        select: { id: true },
      });
      await syncCommentCounts(tx, [parent.post.id]);
      await logAudit({ actorId: actor.id, action: "comment.reply", entity: "PostComment", entityId: row.id, after: { parentId, postId: parent.post.id } }, tx);
      return row;
    });
    invalidateComments([parent.post]);
    return reply;
  });
}
