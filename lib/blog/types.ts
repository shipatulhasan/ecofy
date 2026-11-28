import type { ImageData } from "@/lib/catalog/images";

/** Plain serializable blog data (crosses to client leaves: Load more, rails). */
export type BlogCardData = {
  id: string;
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  /** ISO publish date. */
  date: string;
  category: { name: string; slug: string };
  author: string;
  comments: number;
  image: ImageData | null;
};

export type BlogSidebarData = {
  categories: { name: string; slug: string; count: number }[];
  tags: { name: string; slug: string; count: number }[];
  recent: BlogCardData[];
  gallery: BlogCardData[];
};

export type BlogPage = {
  posts: BlogCardData[];
  total: number;
  page: number;
  totalPages: number;
};

export type PostDetail = BlogCardData & {
  content: string;
  updatedAt: string;
  readingMinutes: number;
  seoTitle: string | null;
  seoDescription: string | null;
  categoryId: string;
  author: string;
  authorImage: string | null;
  tags: { name: string; slug: string }[];
};

/** Public comment: never carries the email. */
export type PublicComment = {
  id: string;
  name: string;
  body: string;
  date: string;
  replies: Omit<PublicComment, "replies">[];
};

export type CommentPage = { comments: PublicComment[]; page: number; hasMore: boolean; total: number };
