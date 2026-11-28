import { SearchXIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CirclePagination } from "@/components/shared/circle-pagination";
import { blogHref, type BlogFilters } from "@/lib/blog-params";
import { blogContent } from "@/lib/config/blog";
import { getBlogPage, getBlogPostsUpTo } from "@/lib/queries/blog";
import { BlogCard, BlogCardSkeleton } from "../blog-card";
import { AppBlogResults } from "./app-blog-results";

/** First row of the 2-column grid loads eagerly. */
const FIRST_ROW = 2;

/**
 * The post grid for the current filters, streamed in a Suspense boundary keyed on
 * them. A page past the end redirects to the last page.
 * - laptop+: Blog_List.jpg's 2 × 424 cards (3 columns when the sidebar is collapsed)
 *   and the numbered circle pagination (page N only);
 * - below laptop: <AppBlogResults>, full-width cards, pages 1..N + "Load more".
 */
export async function BlogResults({ filters }: { filters: BlogFilters }) {
  const { posts, total, totalPages } = await getBlogPage(filters);
  if (filters.page > 1 && filters.page > totalPages) {
    redirect(blogHref(filters, { page: total > 0 ? totalPages : 1 }));
  }
  if (total === 0) return <EmptyResults filters={filters} />;

  const upTo = filters.page > 1 ? await getBlogPostsUpTo(filters) : { posts, page: 1 };
  return (
    <>
      <div className="hidden laptop:flex laptop:flex-col laptop:gap-10">
        <ul className="grid grid-cols-2 gap-6 laptop:group-data-[sidebar=closed]/blog-list:grid-cols-3">
          {posts.map((p, i) => (
            <li key={p.id}>
              <BlogCard post={p} variant="list" imageLoading={i < FIRST_ROW ? "eager" : undefined} />
            </li>
          ))}
        </ul>
        <CirclePagination page={filters.page} totalPages={totalPages} hrefFor={(n) => blogHref(filters, { page: n })} />
      </div>
      <div className="laptop:hidden">
        <AppBlogResults
          initial={upTo.posts}
          firstPage={1}
          lastPage={upTo.page}
          total={total}
          totalPages={totalPages}
          filters={{ q: filters.q, category: filters.category, tag: filters.tag, sort: filters.sort }}
        />
      </div>
    </>
  );
}

/** "52 Results Found" (same cached call as the grid). */
export async function BlogResultCount({ filters }: { filters: BlogFilters }) {
  const { total } = await getBlogPage(filters);
  const t = blogContent.results;
  return (
    <p className="text-copy text-text-body laptop:text-base" aria-live="polite">
      <strong className="font-semibold text-foreground">{total}</strong> {total === 1 ? t.singular : t.suffix}
    </p>
  );
}

function EmptyResults({ filters }: { filters: BlogFilters }) {
  const t = blogContent.empty;
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-secondary text-brand-dark">
        <SearchXIcon aria-hidden className="size-7" />
      </span>
      <h2 className="text-h3">{t.title}</h2>
      <p className="max-w-sm text-copy text-muted-foreground">
        {filters.q ? `No posts match “${filters.q}”. ` : ""}
        {t.description}
      </p>
      <Link
        href={blogHref({ sort: filters.sort, page: 1 })}
        replace
        scroll={false}
        className="press mt-2 inline-flex h-11 items-center rounded-full bg-primary-strong px-8 text-copy font-semibold text-primary-strong-foreground transition-colors hover:bg-brand-dark laptop:bg-primary laptop:text-primary-foreground"
      >
        {t.cta}
      </Link>
    </div>
  );
}

export function BlogResultsSkeleton() {
  return (
    <div role="status" aria-label="Loading posts">
      <ul className="hidden grid-cols-2 gap-6 laptop:grid laptop:group-data-[sidebar=closed]/blog-list:grid-cols-3">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i}>
            <BlogCardSkeleton variant="list" />
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-1 gap-3 tablet:grid-cols-2 tablet:gap-4 laptop:hidden">
        {Array.from({ length: 2 }, (_, i) => (
          <li key={i} className={i === 1 ? "hidden tablet:block" : undefined}>
            <BlogCardSkeleton variant="list" />
          </li>
        ))}
      </ul>
    </div>
  );
}
