import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import { PageTransition } from "@/components/shared/page-transition";
import { Skeleton } from "@/components/ui/skeleton";
import { BlogAppHeader, BlogAppHeaderSkeleton } from "@/components/shop/blog/blog-app-header";
import { BlogResultCount, BlogResults, BlogResultsSkeleton } from "@/components/shop/blog/blog-results";
import { BlogShell } from "@/components/shop/blog/blog-shell";
import { BlogSidebar, BlogSidebarSkeleton } from "@/components/shop/blog/blog-sidebar";
import { BlogSort } from "@/components/shop/blog/blog-sort";
import { breadcrumbJsonLd, PageHero, type Crumb } from "@/components/shop/page-hero";
import { blogHref } from "@/lib/blog-params";
import { blogContent } from "@/lib/config/blog";
import { getBlogSidebar } from "@/lib/queries/blog";
import { absoluteUrl } from "@/lib/site-url";
import { parseBlogParams } from "@/lib/validations/blog";

/**
 * Blog list (designs/screens/web/Blog_List.jpg). URL state: ?q= &category= &tag=
 * &sort= &page= (lib/validations/blog.ts); filtering and paging run in Postgres
 * (lib/queries/blog.ts, cached, tag `posts`).
 *
 * Static shell: breadcrumb band and layout. The sidebar (cached) and the post grid
 * stream in behind same-shape skeletons; the grid's boundary is keyed on the query.
 * Below laptop: <BlogAppHeader> (back, search sheet, tags sheet, category chips)
 * replaces the site header and band, and the list loads more instead of paging.
 */

type Props = PageProps<"/blog">;

const t = blogContent;
const crumbs: Crumb[] = [
  { label: t.crumbs.home, href: "/" },
  { label: t.crumbs.blog, href: "/blog" },
];

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { filters } = parseBlogParams(await searchParams);
  return {
    title: filters.q ? `Search: ${filters.q} · ${t.title}` : t.title,
    description: t.description,
    // Filters, sort and page are views of one list: canonical is always /blog.
    alternates: { canonical: "/blog", types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: `${t.title} RSS` }] } },
    // Search result pages aren't indexed.
    ...(filters.q && { robots: { index: false, follow: true } }),
    openGraph: { type: "website", url: "/blog", title: t.title, description: t.description },
  };
}

export default function BlogPage({ searchParams }: Props) {
  return (
    <PageTransition>
      <Suspense fallback={<BlogAppHeaderSkeleton />}>
        <AppHeader searchParams={searchParams} />
      </Suspense>
      <PageHero laptopOnly crumbs={crumbs} jsonLd={breadcrumbJsonLd(crumbs, absoluteUrl)} />
      <Container className="pt-4 pb-section laptop:pt-8 laptop:pb-20">
        <h1 className="sr-only">{t.title}</h1>
        <BlogShell
          sidebar={
            <Suspense fallback={<BlogSidebarSkeleton />}>
              <Sidebar searchParams={searchParams} />
            </Suspense>
          }
        >
          <Suspense fallback={<MainSkeleton />}>
            <Main searchParams={searchParams} />
          </Suspense>
        </BlogShell>
      </Container>
    </PageTransition>
  );
}

async function AppHeader({ searchParams }: Pick<Props, "searchParams">) {
  const { filters } = parseBlogParams(await searchParams);
  return <BlogAppHeader filters={filters} />;
}

async function Sidebar({ searchParams }: Pick<Props, "searchParams">) {
  const [{ filters }, data] = await Promise.all([searchParams.then(parseBlogParams), getBlogSidebar()]);
  return <BlogSidebar data={data} filters={filters} />;
}

/**
 * Request-time part: validates the params (malformed ?page → clean URL), then the
 * laptop toolbar (sort + count) and the grid, both keyed on the query string.
 */
async function Main({ searchParams }: Pick<Props, "searchParams">) {
  const { filters, pageInvalid } = parseBlogParams(await searchParams);
  if (pageInvalid) redirect(blogHref(filters, { page: 1 }));
  const key = blogHref(filters);
  return (
    <>
      <div className="hidden items-center justify-between gap-6 [grid-area:toolbar] laptop:flex">
        <BlogSort />
        <Suspense key={key} fallback={<Skeleton className="h-6 w-36" />}>
          <BlogResultCount filters={filters} />
        </Suspense>
      </div>
      <div className="[grid-area:main]">
        <Suspense key={key} fallback={<BlogResultsSkeleton />}>
          <BlogResults filters={filters} />
        </Suspense>
      </div>
    </>
  );
}

function MainSkeleton() {
  return (
    <>
      <div className="hidden items-center justify-between [grid-area:toolbar] laptop:flex">
        <Skeleton className="h-10.25 w-56" />
        <Skeleton className="h-6 w-36" />
      </div>
      <div className="[grid-area:main]">
        <BlogResultsSkeleton />
      </div>
    </>
  );
}
