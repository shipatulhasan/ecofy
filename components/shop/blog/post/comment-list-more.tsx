"use client";

import { useState } from "react";
import { loadMoreComments } from "@/lib/actions/blog";
import type { PublicComment } from "@/lib/blog/types";
import { blogContent } from "@/lib/config/blog";
import { CommentItem } from "./comment-item";

/**
 * "Load More" under the comments (Single Blog.png, outline pill): appends the next
 * page of approved comments from the cached `loadMoreComments` action.
 */
export function CommentListMore({ postId, hasMore: initialHasMore }: { postId: string; hasMore: boolean }) {
  const [items, setItems] = useState<PublicComment[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function more() {
    setLoading(true);
    setFailed(false);
    const res = await loadMoreComments({ postId, page: page + 1 });
    setLoading(false);
    if (!res.ok) return setFailed(true);
    setItems((prev) => [...prev, ...res.data.comments.filter((c) => !prev.some((p) => p.id === c.id))]);
    setPage(res.data.page);
    setHasMore(res.data.hasMore);
  }

  return (
    <>
      {items.length > 0 && (
        <ul className="divide-y divide-border border-t border-border">
          {items.map((c) => (
            <li key={c.id}>
              <CommentItem comment={c} />
            </li>
          ))}
        </ul>
      )}
      {hasMore && (
        <button
          type="button"
          onClick={more}
          disabled={loading}
          aria-busy={loading || undefined}
          className="press mt-6 inline-flex h-11 items-center self-start rounded-full border-2 border-primary-strong px-8 text-copy font-semibold text-primary-strong transition-colors hover:bg-primary-strong hover:text-primary-strong-foreground disabled:opacity-60 laptop:mt-8 laptop:h-11.25 laptop:border-primary laptop:text-primary laptop:hover:bg-primary laptop:hover:text-primary-foreground"
        >
          {failed ? "Try again" : blogContent.comments.loadMore}
        </button>
      )}
    </>
  );
}
