"use client";

import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { loadMorePosts } from "@/lib/actions/blog";
import { BLOG_PAGE_SIZE, type BlogFilters } from "@/lib/blog-params";
import type { BlogCardData } from "@/lib/blog/types";
import { blogContent } from "@/lib/config/blog";
import { BlogCard } from "../blog-card";

/** First cards load eagerly (the first row on tablet). */
const EAGER = 2;

/**
 * Blog list below laptop: full-width cards (1 / 2 columns), then "Showing X of N",
 * a progress bar and "Load more" instead of numbered pages.
 *
 * `?page=N` means "posts 1..N pages": the server sends them all (`initial`), so a
 * reload, a shared link or Back rebuilds the same list. "Load more" calls the
 * `loadMorePosts` server action, appends the page and writes `?page=N+1` with
 * history.replaceState (no server render). An IntersectionObserver loads the next
 * page shortly before the end; the button stays for keyboard / no-IO users.
 */
export function AppBlogResults({
  initial,
  firstPage,
  lastPage: initialLast,
  total,
  totalPages,
  filters,
}: {
  initial: BlogCardData[];
  firstPage: number;
  lastPage: number;
  total: number;
  totalPages: number;
  filters: Omit<BlogFilters, "page">;
}) {
  const t = blogContent.app;
  const [items, setItems] = useState(initial);
  const [lastPage, setLastPage] = useState(initialLast);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const shown = Math.min((firstPage - 1) * BLOG_PAGE_SIZE + items.length, total);
  const hasMore = lastPage < totalPages;

  async function loadMore() {
    if (busy.current || !hasMore) return;
    busy.current = true;
    setLoading(true);
    setFailed(false);
    const next = lastPage + 1;
    try {
      const res = await loadMorePosts({ ...filters, page: next });
      if (!res.ok) throw new Error(res.error);
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.data.posts.filter((p) => !seen.has(p.id))];
      });
      setLastPage(next);
      const url = new URL(window.location.href);
      url.searchParams.set("page", String(next));
      window.history.replaceState(window.history.state, "", url);
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  const loadRef = useRef(loadMore);
  useEffect(() => {
    loadRef.current = loadMore;
  });
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || failed || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && loadRef.current(), {
      rootMargin: "0px 0px 600px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, failed, lastPage]);

  return (
    <div className="flex flex-col">
      <ul aria-label="Posts" className="grid grid-cols-1 gap-3 tablet:grid-cols-2 tablet:gap-4">
        {items.map((p, i) => (
          <li key={p.id} className="min-w-0">
            <BlogCard post={p} variant="list" imageLoading={i < EAGER ? "eager" : undefined} />
          </li>
        ))}
        {loading &&
          Array.from({ length: 2 }, (_, i) => (
            <li key={`loading-${i}`} aria-hidden className={i === 1 ? "hidden tablet:block" : undefined}>
              <Skeleton className="aspect-[424/440] w-full rounded-2xl" />
            </li>
          ))}
      </ul>

      <div ref={sentinel} className="flex flex-col items-center gap-2 px-4 pt-6">
        <p className="text-caption text-text-subtle" aria-live="polite">
          {t.showing(shown, total)}
        </p>
        <div aria-hidden className="h-1 w-40 overflow-hidden rounded-full bg-muted-strong">
          <div className="h-full rounded-full bg-primary-strong transition-[width]" style={{ width: `${(shown / Math.max(total, 1)) * 100}%` }} />
        </div>
        {hasMore && (
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="press mt-2 inline-flex h-11 items-center rounded-full border border-primary-strong px-8 text-copy font-semibold text-primary-strong transition-colors disabled:opacity-60"
          >
            {failed ? t.retry : t.loadMore}
          </button>
        )}
      </div>
    </div>
  );
}
