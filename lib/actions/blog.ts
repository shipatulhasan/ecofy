"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { CacheTags } from "@/lib/cache-tags";
import { prisma } from "@/lib/db";
import { getBlogPage, getPostComments } from "@/lib/queries/blog";
import { clientIp, consume } from "@/lib/rate-limit";
import { checkFormToken, issueFormToken } from "@/lib/forms/time-token";
import { commentSchema, loadMoreCommentsSchema, loadMorePostsSchema } from "@/lib/validations/blog";
import type { BlogPage, CommentPage } from "@/lib/blog/types";
import { ActionError, type ActionResult } from "./result";
import { runAction } from "./safe-action";

/**
 * Public blog actions (no session): Load more (list + comments) and guest comments.
 * Comments are rate limited per IP, carry a honeypot and a signed time-to-submit
 * token (lib/forms/time-token.ts), and are stored PENDING until a moderator
 * approves them, so only the admin moderation queue (`comment-queue`) is expired.
 */

const COMMENT_LIMIT = { window: 600, max: 5 }; // 5 comments per IP per 10 minutes
const TOKEN_SCOPE = "post-comment";

/** Below laptop: the next page of the list ("Load more"). */
export async function loadMorePosts(input: unknown): Promise<ActionResult<BlogPage>> {
  return runAction(loadMorePostsSchema, input, (f) => getBlogPage(f));
}

/** "Load More" under the comments. */
export async function loadMoreComments(input: unknown): Promise<ActionResult<CommentPage>> {
  return runAction(loadMoreCommentsSchema, input, ({ postId, page }) => getPostComments(postId, page));
}

/** Issued when the comment form is first used; the page itself stays static. */
export async function getCommentToken(): Promise<string> {
  return issueFormToken(TOKEN_SCOPE);
}

const COMMENT_PENDING_MESSAGE = "Thanks! Your comment is awaiting moderation and will appear once it's approved.";

/** "Leave a Comment" (useKeptForm: previous state, FormData). */
export async function submitComment(_prev: ActionResult<{ message: string }> | null, formData: FormData): Promise<ActionResult<{ message: string }>> {
  const input = Object.fromEntries(
    ["postId", "parentId", "name", "email", "body", "website", "token"].map((k) => [k, formData.get(k) || undefined]),
  );
  return runAction(commentSchema, input, async ({ website, token, ...c }) => {
    const ip = await clientIp();
    const limit = await consume(`comment:${ip}`, COMMENT_LIMIT);
    if (!limit.allowed) {
      const minutes = Math.ceil((limit.retryAfter ?? 60) / 60);
      throw new ActionError(`Too many comments. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`);
    }
    // Bot: pretend it worked, store nothing.
    if (website) return { message: COMMENT_PENDING_MESSAGE };

    const check = checkFormToken(TOKEN_SCOPE, token);
    if (check === "too-fast") throw new ActionError("That was quick! Please wait a moment and try again.");
    if (check !== "ok") throw new ActionError("This form has expired. Reload the page and try again.");

    const post = await prisma.post.findFirst({
      where: { id: c.postId, status: "PUBLISHED", publishedAt: { lte: new Date() } },
      select: { id: true },
    });
    if (!post) throw new ActionError("This post is no longer available.");
    if (c.parentId) {
      // Replies are one level deep: the parent must be an approved top-level comment on this post.
      const parent = await prisma.postComment.findFirst({
        where: { id: c.parentId, postId: post.id, parentId: null, status: "APPROVED" },
        select: { id: true },
      });
      if (!parent) throw new ActionError("You can't reply to that comment.");
    }

    const userAgent = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
    await prisma.postComment.create({
      data: {
        postId: post.id,
        parentId: c.parentId ?? null,
        name: c.name,
        email: c.email,
        body: c.body,
        status: "PENDING",
        ip: ip === "unknown" ? null : ip,
        userAgent,
      },
    });
    updateTag(CacheTags.commentQueue); // admin "Comments" badge
    return { message: COMMENT_PENDING_MESSAGE };
  });
}
