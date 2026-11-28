import { asset } from "@/lib/assets";
import type { Promo } from "@/lib/config/home";

/**
 * Blog copy (Blog_List.jpg, Single Blog.png). Post content itself is in the DB;
 * the seeded posts are placeholder copy (prisma/seed-blog.ts).
 */
export const blogContent = {
  title: "Blog",
  description: "Recipes, seasonal produce guides and healthy-eating tips from the Ecofy kitchen.",
  crumbs: { home: "Home", blog: "Blog" },
  filterButton: "Filter",
  sortLabel: "Sort by:",
  results: { singular: "Result Found", suffix: "Results Found" },
  sidebar: {
    searchPlaceholder: "Search...",
    searchLabel: "Search the blog",
    categories: "Top Categories",
    tags: "Popular Tag",
    gallery: "Our Gallery",
    recent: "Recently Added",
  },
  card: { by: "By", comments: (n: number) => `${n} ${n === 1 ? "Comment" : "Comments"}`, readMore: "Read More" },
  empty: {
    title: "No posts found",
    description: "Try another search, category or tag.",
    cta: "Clear filters",
  },
  app: {
    all: "All",
    count: (n: number) => `${n} ${n === 1 ? "post" : "posts"}`,
    search: "Search posts",
    tags: "Tags",
    showing: (shown: number, total: number) => `Showing ${shown} of ${total} posts`,
    loadMore: "Load more",
    retry: "Couldn't load more posts. Try again",
  },
  post: {
    minRead: (n: number) => `${n} min read`,
    share: "Share:",
    tags: "Tags:",
    previous: "Previous post",
    next: "Next post",
    related: "Related Posts",
    back: "Back to blog",
  },
  comments: {
    formTitle: "Leave a Comment",
    name: "Full Name",
    email: "Email",
    message: "Message",
    messagePlaceholder: "Write your comment here…",
    remember: "Save my name and email in this browser for the next time I comment.",
    submit: "Post Comments",
    openSheet: "Leave a comment",
    title: "Comments",
    empty: "No comments yet. Be the first to share your thoughts.",
    loadMore: "Load More",
    reply: "Reply",
    replyingTo: (name: string) => `Replying to ${name}`,
    cancelReply: "Cancel reply",
    privacy: "Your email is never shown. Comments appear after moderation.",
  },
  /** Single Blog.png promo under the post body (dark, wide). */
  promo: {
    eyebrow: "Summer Sales",
    title: "Fresh Fruit",
    image: asset("banners", "blog-promo-bg"),
    tone: "dark",
    highlight: { lead: "Up to", value: "56%", trail: "Off" },
    cta: { label: "Shop Now", href: "/shop?category=fresh-fruit" },
  } satisfies Promo,
} as const;
