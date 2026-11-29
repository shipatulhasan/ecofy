import { z } from "zod";
import { SLUG_RE } from "@/lib/admin/products/rules";

/**
 * Admin → Add / Edit Post. The SAME schema runs in the browser (react-hook-form)
 * and in the server action (runAdminAction). Content HTML is sanitized on the server.
 */
export const POST_STATUSES = ["DRAFT", "PUBLISHED", "SCHEDULED"] as const;
export type PostStatusValue = (typeof POST_STATUSES)[number];

const id = z.string().trim().min(1).max(40);
const text = (max: number) => z.string().trim().max(max, `At most ${max} characters`);

export const postSlugSchema = z.string().trim().min(1, "Required").max(120).regex(SLUG_RE, "Lowercase letters, numbers and dashes only");

/** Plain text of the editor HTML (for "is there any content?"). */
const hasText = (html: string) => html.replace(/<img\b[^>]*>/g, "x").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim().length > 0;

export const postFormSchema = z
  .object({
    id: id.optional(),
    status: z.enum(POST_STATUSES),
    title: z.string().trim().min(3, "Add a title").max(160, "At most 160 characters"),
    slug: postSlugSchema,
    excerpt: text(300),
    content: z.string().max(200_000, "The post is too long"),
    coverImageId: id.nullable(),
    coverAlt: text(200),
    categoryId: z.string().trim().min(1, "Choose a category").max(40),
    tags: z.array(z.string().trim().min(1).max(40)).max(15, "At most 15 tags"),
    /** ISO date-time. Required to schedule; optional (backdate) when publishing. */
    publishedAt: z.union([z.iso.datetime({ offset: true }), z.literal(""), z.null()]).transform((v) => (v ? v : null)),
    seoTitle: text(70),
    seoDescription: text(160),
  })
  .superRefine((d, ctx) => {
    if (d.status === "DRAFT") return;
    if (!hasText(d.content)) ctx.addIssue({ code: "custom", path: ["content"], message: "Write the post before publishing" });
    if (!d.coverImageId) ctx.addIssue({ code: "custom", path: ["coverImageId"], message: "Add a cover image before publishing" });
    if (d.status === "SCHEDULED" && !d.publishedAt) ctx.addIssue({ code: "custom", path: ["publishedAt"], message: "Pick when to publish" });
  });

export type PostFormValues = z.input<typeof postFormSchema>;
export type PostFormData = z.output<typeof postFormSchema>;

export const checkPostSlugSchema = z.object({ slug: postSlugSchema, excludeId: id.optional() });
export const postIdsSchema = z.object({ ids: z.array(id).min(1).max(200) });
export const bulkPostStatusSchema = z.object({ ids: z.array(id).min(1).max(200), status: z.enum(["PUBLISHED", "DRAFT"]) });
export const inlinePostCategorySchema = z.object({ name: z.string().trim().min(2, "At least 2 characters").max(60) });

export const COMMENT_ACTIONS = ["approve", "spam", "pending", "delete"] as const;
export const moderateCommentsSchema = z.object({ ids: z.array(id).min(1).max(200), action: z.enum(COMMENT_ACTIONS) });
/** Staff reply (published as APPROVED under the comment, one level deep). */
export const replyCommentSchema = z.object({ parentId: id, body: z.string().trim().min(2, "Write a reply").max(2000) });
