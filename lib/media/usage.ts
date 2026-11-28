import type { Prisma } from "@/lib/generated/prisma/client";

/**
 * Every relation that keeps a Media row alive. Cleanup, delete guards and the
 * library's used/unused filter all go through these, so a new image owner is
 * added in one place.
 */
export const MEDIA_UNUSED = {
  productImages: { none: {} },
  categoryImages: { none: {} },
  postCovers: { none: {} },
  postContent: { none: {} },
} satisfies Prisma.MediaWhereInput;

export const MEDIA_USED = {
  OR: [{ productImages: { some: {} } }, { categoryImages: { some: {} } }, { postCovers: { some: {} } }, { postContent: { some: {} } }],
} satisfies Prisma.MediaWhereInput;
