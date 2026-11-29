/**
 * Admin Blog URL state. Pure: parsed on the server page, serialized by client toolbars.
 *   /admin/blog?q=&status=&category=&page=
 *   /admin/blog/comments?status=&q=&page=
 */
export const POST_STATUS_PARAMS = { draft: "DRAFT", published: "PUBLISHED", scheduled: "SCHEDULED" } as const;
export type PostStatusParam = keyof typeof POST_STATUS_PARAMS;
export const POSTS_PER_PAGE = 10;

export type PostListParams = { q: string; status: PostStatusParam | null; category: string | null; page: number };

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const page = (v: string | string[] | undefined) => Math.max(1, Math.min(10_000, Number.parseInt(one(v), 10) || 1));

export function parsePostParams(sp: Raw): PostListParams {
  const status = one(sp.status) in POST_STATUS_PARAMS ? (one(sp.status) as PostStatusParam) : null;
  const category = /^[a-z0-9-]{1,120}$/.test(one(sp.category)) ? one(sp.category) : null;
  return { q: one(sp.q).trim().slice(0, 100), status, category, page: page(sp.page) };
}

/** Serialize, dropping defaults. A patch without `page` resets to page 1. */
export function postParamsHref(p: PostListParams, patch: Partial<PostListParams> = {}): string {
  const next = { ...p, page: "page" in patch ? patch.page! : 1, ...patch };
  const s = new URLSearchParams();
  if (next.q) s.set("q", next.q);
  if (next.status) s.set("status", next.status);
  if (next.category) s.set("category", next.category);
  if (next.page > 1) s.set("page", String(next.page));
  const qs = s.toString();
  return `/admin/blog${qs ? `?${qs}` : ""}`;
}

export const hasPostFilters = (p: PostListParams) => Boolean(p.q || p.status || p.category);

// ── comments ──

export const COMMENT_STATUS_PARAMS = { pending: "PENDING", approved: "APPROVED", spam: "SPAM" } as const;
export type CommentStatusParam = keyof typeof COMMENT_STATUS_PARAMS | "all";
export const COMMENTS_PER_PAGE = 20;

export type CommentListParams = { q: string; status: CommentStatusParam; page: number };

export function parseCommentParams(sp: Raw): CommentListParams {
  const raw = one(sp.status);
  const status: CommentStatusParam = raw in COMMENT_STATUS_PARAMS || raw === "all" ? (raw as CommentStatusParam) : "pending";
  return { q: one(sp.q).trim().slice(0, 100), status, page: page(sp.page) };
}

/** Default tab is "pending" (the moderation queue). */
export function commentParamsHref(p: CommentListParams, patch: Partial<CommentListParams> = {}): string {
  const next = { ...p, page: "page" in patch ? patch.page! : 1, ...patch };
  const s = new URLSearchParams();
  if (next.status !== "pending") s.set("status", next.status);
  if (next.q) s.set("q", next.q);
  if (next.page > 1) s.set("page", String(next.page));
  const qs = s.toString();
  return `/admin/blog/comments${qs ? `?${qs}` : ""}`;
}
