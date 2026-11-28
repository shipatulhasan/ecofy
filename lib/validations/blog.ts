import { z } from "zod";
import { BLOG_SORTS, type BlogFilters } from "@/lib/blog-params";

/**
 * /blog searchParams → BlogFilters. Like the shop (lib/validations/shop.ts): every
 * field falls back instead of throwing; only a malformed `page` is reported so the
 * page can redirect to a clean URL.
 */
type RawParams = Record<string, string | string[] | undefined>;

const one = (v: unknown) => {
  const x = Array.isArray(v) ? v[0] : v;
  return x === "" ? undefined : x;
};
const slug = z.preprocess(one, z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).optional()).catch(undefined);

const blogSearchParamsSchema = z.object({
  q: z.preprocess(one, z.string().trim().max(100).optional()).catch(undefined),
  category: slug,
  tag: slug,
  sort: z.preprocess(one, z.enum(BLOG_SORTS).default("latest")).catch("latest"),
});

export function parseBlogParams(raw: RawParams): { filters: BlogFilters; pageInvalid: boolean } {
  const p = blogSearchParamsSchema.parse(raw);
  const rawPage = one(raw.page);
  const pageOk = rawPage === undefined || (typeof rawPage === "string" && /^[1-9]\d{0,5}$/.test(rawPage));
  return {
    filters: { q: p.q || undefined, category: p.category, tag: p.tag, sort: p.sort, page: pageOk && rawPage ? Number(rawPage) : 1 },
    pageInvalid: !pageOk,
  };
}

/** Load more (below laptop): the same filters plus the page to fetch. */
export const loadMorePostsSchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().max(120).optional(),
  tag: z.string().max(120).optional(),
  sort: z.enum(BLOG_SORTS),
  page: z.number().int().min(2).max(10_000),
});

/** Guest comment (Single Blog "Leave a Comment"). `website` is the honeypot. */
export const commentSchema = z.object({
  postId: z.string().min(1).max(40),
  parentId: z.string().min(1).max(40).optional(),
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Please enter a valid email.")),
  body: z.string().trim().min(2, "Please write a comment.").max(2000, "Keep it under 2000 characters."),
  website: z.string().max(200).optional().default(""),
  token: z.string().max(200).default(""),
});
export type CommentInput = z.infer<typeof commentSchema>;

export const loadMoreCommentsSchema = z.object({
  postId: z.string().min(1).max(40),
  page: z.number().int().min(2).max(1000),
});
