import { CalendarDaysIcon, SearchIcon } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { blogHref, DEFAULT_BLOG_FILTERS, type BlogFilters } from "@/lib/blog-params";
import type { BlogCardData, BlogSidebarData } from "@/lib/blog/types";
import { blogContent } from "@/lib/config/blog";
import { laptopSizes } from "@/lib/image-sizes";
import { cn } from "@/lib/utils";

const t = blogContent.sidebar;
const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/**
 * Blog sidebar (Blog_List.jpg left column, Single Blog.png right column): search,
 * Top Categories with counts, Popular Tag pills, Our Gallery (covers of the newest
 * posts) and Recently Added. Sections are separated by hairlines, 20 design-px above
 * each heading. Every link is URL state on /blog (?category= / ?tag= / ?q=).
 *
 * `filters`: the list page's current filters (active category/tag, links keep the
 * other filters). Omitted on a post page, where links start a fresh /blog query.
 * `sections`: below laptop the list page shows none of this (chips + sheets instead);
 * a post page shows search, categories and tags under the article.
 */
export function BlogSidebar({ data, filters, className }: { data: BlogSidebarData; filters?: BlogFilters; className?: string }) {
  const base = filters ?? DEFAULT_BLOG_FILTERS;
  return (
    <div className={cn("flex flex-col", className)}>
      <section aria-label={t.searchLabel} className="border-b border-border pb-6 laptop:pb-7">
        <BlogSearchForm filters={filters} />
      </section>

      <SidebarSection title={t.categories}>
        <ul className="flex flex-col laptop:gap-4">
          {data.categories.map((c) => {
            const on = filters?.category === c.slug;
            return (
              <li key={c.slug}>
                <Link
                  href={blogHref(base, { category: on ? undefined : c.slug })}
                  aria-current={on ? "page" : undefined}
                  scroll={!filters}
                  className={cn(
                    "tap-target flex items-center justify-between gap-3 py-2.5 text-copy transition-colors hover:text-brand-dark laptop:py-0",
                    on ? "font-medium text-brand-dark" : "text-foreground",
                  )}
                >
                  <span>{c.name}</span>
                  <span className="text-muted-foreground">({c.count})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </SidebarSection>

      <SidebarSection title={t.tags}>
        <TagPills tags={data.tags} filters={filters} />
      </SidebarSection>

      {data.gallery.length > 0 && (
        <SidebarSection title={t.gallery} className="hidden laptop:block">
          <ul className="grid grid-cols-4 gap-2">
            {data.gallery.map((p) => (
              <li key={p.id}>
                <Link
                  href={p.href}
                  transitionTypes={["nav-forward"]}
                  className="group/gallery relative block aspect-square overflow-hidden rounded-md bg-muted"
                  aria-label={p.title}
                >
                  {p.image && (
                    <Image
                      src={p.image.url}
                      alt=""
                      fill
                      sizes={laptopSizes(100)}
                      className="object-cover transition-[scale] duration-500 motion-safe:group-hover/gallery:scale-110"
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </SidebarSection>
      )}

      {data.recent.length > 0 && (
        <SidebarSection title={t.recent} className="hidden border-b-0 laptop:block">
          <ul className="flex flex-col gap-4">
            {data.recent.map((p) => (
              <li key={p.id}>
                <RecentPost post={p} />
              </li>
            ))}
          </ul>
        </SidebarSection>
      )}
    </div>
  );
}

function SidebarSection({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("border-b border-border pt-5 pb-6", className)}>
      <h2 className="mb-3 text-h4 font-medium text-foreground laptop:mb-4">{title}</h2>
      {children}
    </section>
  );
}

/** GET form → /blog?q=… (works without JS; next/form makes it a client navigation). Keeps category/tag. */
export function BlogSearchForm({ filters, autoFocus }: { filters?: BlogFilters; autoFocus?: boolean }) {
  return (
    <Form action="/blog" role="search" className="relative">
      <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-foreground" />
      <input
        type="search"
        name="q"
        defaultValue={filters?.q ?? ""}
        placeholder={t.searchPlaceholder}
        aria-label={t.searchLabel}
        maxLength={100}
        enterKeyHint="search"
        autoFocus={autoFocus}
        className="h-12 w-full rounded-md border border-border bg-background pr-4 pl-11 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 laptop:h-12.25 laptop:text-copy"
      />
      {filters?.category && <input type="hidden" name="category" value={filters.category} />}
      {filters?.tag && <input type="hidden" name="tag" value={filters.tag} />}
    </Form>
  );
}

/** Popular Tag pills: the active one filled (primary-strong below laptop for AA white text). */
export function TagPills({ tags, filters }: { tags: BlogSidebarData["tags"]; filters?: BlogFilters }) {
  const base = filters ?? DEFAULT_BLOG_FILTERS;
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const on = filters?.tag === tag.slug;
        return (
          <li key={tag.slug}>
            <Link
              href={blogHref(base, { tag: on ? undefined : tag.slug })}
              aria-current={on ? "page" : undefined}
              scroll={!filters}
              className={cn(
                "press tap-target inline-flex h-9 items-center rounded-full px-4 text-copy transition-colors laptop:h-8.25",
                on
                  ? "bg-primary-strong text-primary-strong-foreground laptop:bg-primary laptop:text-primary-foreground"
                  : "bg-muted-strong text-foreground hover:bg-secondary hover:text-brand-dark",
              )}
            >
              {tag.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Recently Added row: 100×77 photo, 2-line title, calendar + date. */
function RecentPost({ post }: { post: BlogCardData }) {
  return (
    <article className="group/recent relative flex gap-3">
      <div className="relative h-19.25 w-25 shrink-0 overflow-hidden rounded-md bg-muted">
        {post.image && <Image src={post.image.url} alt="" fill sizes={laptopSizes(100)} className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-2">
        <h3 className="line-clamp-2 text-base leading-normal font-medium text-foreground transition-colors group-hover/recent:text-brand-dark">
          <Link href={post.href} transitionTypes={["nav-forward"]} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="flex items-center gap-1.5 text-copy text-muted-foreground">
          <CalendarDaysIcon aria-hidden className="size-4.5 text-primary" />
          <time dateTime={post.date}>{dateFmt.format(new Date(post.date))}</time>
        </p>
      </div>
    </article>
  );
}

export function BlogSidebarSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex flex-col gap-6", className)}>
      <Skeleton className="h-12.25 w-full" />
      <Skeleton className="h-6 w-40" />
      {Array.from({ length: 7 }, (_, i) => (
        <Skeleton key={i} className="h-5 w-full" />
      ))}
      <Skeleton className="h-6 w-32" />
      <div className="flex flex-wrap gap-2">
        {["w-20", "w-18", "w-24", "w-16", "w-22", "w-20"].map((w, i) => (
          <Skeleton key={i} className={cn("h-8.25 rounded-full", w)} />
        ))}
      </div>
    </div>
  );
}
