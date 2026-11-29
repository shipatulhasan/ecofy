import { SearchIcon, TagsIcon } from "lucide-react";
import Link from "next/link";
import { AppBackButton } from "@/components/shared/app-back-button";
import { Rail, RailItem } from "@/components/shared/rail";
import { Skeleton } from "@/components/ui/skeleton";
import { blogHref, type BlogFilters } from "@/lib/blog-params";
import { blogContent } from "@/lib/config/blog";
import { getBlogPage, getBlogSidebar } from "@/lib/queries/blog";
import { cn } from "@/lib/utils";
import { BlogHeaderSheet } from "./blog-header-sheet";
import { BlogSearchForm, TagPills } from "./blog-sidebar";

const t = blogContent.app;

/**
 * The blog list's app header below laptop (no PNG; decision in DESIGN.md), in place
 * of the site header (`[data-app-header]` hides it, globals.css sizes
 * `--app-header-h`):
 *
 *   row 1  back · "Blog" + "N posts" (or the search / tag) · search · tags
 *   row 2  category chips (All + categories with posts), the sidebar's categories
 *
 * Search and Popular Tag open bottom sheets; recent posts and the gallery are
 * laptop-only. Rendered inside one Suspense boundary (<BlogAppHeaderSkeleton>
 * keeps the same height).
 */
export async function BlogAppHeader({ filters }: { filters: BlogFilters }) {
  const [sidebar, { total }] = await Promise.all([getBlogSidebar(), getBlogPage(filters)]);
  const tag = filters.tag ? sidebar.tags.find((x) => x.slug === filters.tag)?.name ?? filters.tag : null;
  const subtitle = [t.count(total), filters.q && `“${filters.q}”`, tag && `#${tag}`].filter(Boolean).join(" · ");
  const categories = sidebar.categories.filter((c) => c.count > 0 || c.slug === filters.category);

  return (
    <Frame>
      <div className="flex h-15 items-center gap-1 pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(0.5rem,env(safe-area-inset-left))]">
        <AppBackButton />
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <h1 className="truncate text-lg font-semibold text-foreground">{blogContent.title}</h1>
          <p className="truncate text-[0.6875rem] text-text-subtle" aria-live="polite">
            {subtitle}
          </p>
        </div>
        <BlogHeaderSheet label={t.search} title={t.search} icon={<SearchIcon aria-hidden className="size-5 stroke-2" />} badge={Boolean(filters.q)}>
          <BlogSearchForm filters={filters} autoFocus />
        </BlogHeaderSheet>
        <BlogHeaderSheet label={t.tags} title={blogContent.sidebar.tags} icon={<TagsIcon aria-hidden className="size-5 stroke-2" />} badge={Boolean(filters.tag)}>
          <TagPills tags={sidebar.tags} filters={filters} />
        </BlogHeaderSheet>
      </div>
      <Rail size="chip" bleed={false} aria-label="Categories" className="scroll-px-4 gap-2 px-4 pt-1 pb-1.5 tablet:gap-2">
        {[{ name: t.all, slug: "", count: 0 }, ...categories].map((c) => {
          const on = (filters.category ?? "") === c.slug;
          return (
            <RailItem key={c.slug || "all"}>
              <Link
                href={blogHref(filters, { category: c.slug || undefined })}
                replace
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={cn(
                  // 36px chip inside a 44px hit area (::after), as on the Shop.
                  "press relative inline-flex h-9 items-center rounded-full border px-3.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:-inset-y-1",
                  on ? "border-primary-strong bg-primary-strong text-primary-strong-foreground" : "border-border bg-background text-foreground",
                )}
              >
                {c.name}
                {c.slug && <span className={cn("ml-1", on ? "opacity-80" : "text-muted-foreground")}>{c.count}</span>}
              </Link>
            </RailItem>
          );
        })}
      </Rail>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <header
      data-app-header="blog"
      className="sticky top-0 z-40 border-b border-border bg-background pt-[env(safe-area-inset-top)] [view-transition-name:blog-app-header] laptop:hidden"
    >
      {children}
    </header>
  );
}

export function BlogAppHeaderSkeleton() {
  return (
    <Frame>
      <div className="flex h-15 items-center gap-1 pr-2 pl-2">
        <AppBackButton />
        <span role="status" aria-label="Loading" className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-3 w-24" />
        </span>
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="size-11 rounded-full" />
      </div>
      <div aria-hidden className="flex gap-2 overflow-hidden px-4 pt-1 pb-1.5">
        {["w-12", "w-26", "w-24", "w-20", "w-20"].map((w, i) => (
          <Skeleton key={i} className={`h-9 shrink-0 rounded-full ${w}`} />
        ))}
      </div>
    </Frame>
  );
}
