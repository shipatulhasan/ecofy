/**
 * Blog list URL state (/blog?q=&category=&tag=&sort=&page=). Client-safe: used by
 * the sidebar links, chips, sort select and pagination. Parsing/validation is in
 * lib/validations/blog.ts.
 */
export const BLOG_PAGE_SIZE = 10;
/** Below laptop, `?page=N` renders posts 1..N; capped like the shop. */
export const BLOG_MAX_CUMULATIVE_PAGES = 10;

export const BLOG_SORTS = ["latest", "oldest", "comments"] as const;
export type BlogSort = (typeof BLOG_SORTS)[number];
export const BLOG_SORT_LABELS: Record<BlogSort, string> = {
  latest: "Latest",
  oldest: "Oldest",
  comments: "Most commented",
};

export type BlogFilters = {
  q?: string;
  category?: string;
  tag?: string;
  sort: BlogSort;
  page: number;
};

export const DEFAULT_BLOG_FILTERS: BlogFilters = { sort: "latest", page: 1 };

/** Stable key order, defaults left out. Any patch that isn't `page` resets the page. */
export function blogHref(f: BlogFilters, patch: Partial<BlogFilters> = {}): string {
  const next: BlogFilters = { ...f, ...("page" in patch ? {} : { page: 1 }), ...patch };
  const sp = new URLSearchParams();
  if (next.q) sp.set("q", next.q);
  if (next.category) sp.set("category", next.category);
  if (next.tag) sp.set("tag", next.tag);
  if (next.sort !== "latest") sp.set("sort", next.sort);
  if (next.page > 1) sp.set("page", String(next.page));
  const qs = sp.toString();
  return qs ? `/blog?${qs}` : "/blog";
}

export function hasBlogFilters(f: BlogFilters): boolean {
  return Boolean(f.q || f.category || f.tag);
}

export const postHref = (slug: string) => `/blog/${slug}`;
