import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import { PageTransition } from "@/components/shared/page-transition";
import { Skeleton } from "@/components/ui/skeleton";
import { BlogSidebar, BlogSidebarSkeleton } from "@/components/shop/blog/blog-sidebar";
import { CommentComposer } from "@/components/shop/blog/post/comment-form";
import { CommentItem } from "@/components/shop/blog/post/comment-item";
import { CommentListMore } from "@/components/shop/blog/post/comment-list-more";
import { PostAppHeader } from "@/components/shop/blog/post/post-app-header";
import { PostArticleHeader, PostBody, PostPrevNext, PostPromo, PostTags, RelatedPosts } from "@/components/shop/blog/post/post-article";
import { breadcrumbJsonLd, PageHero, PageHeroFrame, type Crumb } from "@/components/shop/page-hero";
import { postHtmlToText } from "@/lib/blog/html";
import type { PostDetail } from "@/lib/blog/types";
import { blogContent } from "@/lib/config/blog";
import { getAdjacentPosts, getBlogSidebar, getPost, getPostComments, getPostSlugRedirect, getPublishedPostSlugs, getRelatedPosts } from "@/lib/queries/blog";
import { getStoreSettings } from "@/lib/queries/settings";
import { articleJsonLd } from "@/lib/seo/article-jsonld";
import { jsonLdString } from "@/lib/seo/product-jsonld";
import { absoluteUrl } from "@/lib/site-url";

/**
 * Single post (designs/screens/web/Single Blog.png). Every published post is
 * prerendered (generateStaticParams); newer ones render on first request and are
 * cached (tags `post:{slug}` + `posts`). An unknown / draft / scheduled slug checks
 * SlugRedirect first (renamed post → 308; full page loads get it from proxy.ts),
 * then 404s.
 *
 * Main column (872): cover, meta, title, author + share, body, promo, then (added
 * beyond the PNG) tags, previous / next and related posts, then the comment form and
 * approved comments. Sidebar (400) as on the list. Below laptop: <PostAppHeader>
 * (back · share), full-bleed cover, the form in a bottom sheet, related posts as a rail,
 * the sidebar's search / categories / tags under the article.
 */

type Props = PageProps<"/blog/[slug]">;

/** With Cache Components the list must not be empty; a placeholder slug just 404s. */
export async function generateStaticParams() {
  try {
    const slugs = await getPublishedPostSlugs();
    if (slugs.length > 0) return slugs.map(({ slug }) => ({ slug }));
  } catch (e) {
    console.warn("[blog] generateStaticParams: no database, posts render on demand", e instanceof Error ? e.message : e);
  }
  return [{ slug: "__no-posts" }];
}

async function loadPost(slug: string): Promise<PostDetail> {
  const post = await getPost(slug);
  if (post) return post;
  const moved = await getPostSlugRedirect(slug);
  if (moved) permanentRedirect(`/blog/${moved}`);
  notFound();
}

const description = (post: PostDetail) => post.seoDescription || post.excerpt || postHtmlToText(post.content).slice(0, 160);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost((await params).slug);
  const title = post.seoTitle || post.title;
  const desc = description(post);
  const images = post.image ? [{ url: post.image.url, width: post.image.width, height: post.image.height, alt: post.image.alt }] : undefined;
  return {
    title,
    description: desc,
    alternates: { canonical: post.href },
    openGraph: {
      type: "article",
      url: post.href,
      title,
      description: desc,
      publishedTime: post.date,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      section: post.category.name,
      tags: post.tags.map((t) => t.name),
      images,
    },
    twitter: { card: "summary_large_image", title, description: desc, images: images?.map((i) => i.url) },
  };
}

export default function PostPage({ params }: Props) {
  // params are URL data: read them inside Suspense so navigations stay instant (cached post shell streams in).
  return (
    <PageTransition>
      <Suspense fallback={<PostPageSkeleton />}>
        <PostView slug={params.then((p) => p.slug)} />
      </Suspense>
    </PageTransition>
  );
}

async function PostView({ slug }: { slug: Promise<string> }) {
  const post = await loadPost(await slug);
  const { store } = await getStoreSettings();
  const shareUrl = absoluteUrl(post.href);
  const imageUrl = post.image ? absoluteUrl(post.image.url) : undefined;
  const crumbs: Crumb[] = [
    { label: blogContent.crumbs.home, href: "/" },
    { label: blogContent.crumbs.blog, href: "/blog" },
    { label: post.title, href: post.href },
  ];

  return (
    <>
      <PostAppHeader category={post.category.name} url={shareUrl} title={post.title} />
      <PageHero laptopOnly crumbs={crumbs} jsonLd={breadcrumbJsonLd(crumbs, absoluteUrl)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(articleJsonLd(post, store, description(post), absoluteUrl)) }} />
      <Container className="pb-section laptop:pt-8 laptop:pb-20">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 laptop:grid-cols-[minmax(0,1fr)_25rem] laptop:gap-12">
          <article className="min-w-0">
            <PostArticleHeader post={post} shareUrl={shareUrl} imageUrl={imageUrl} />
            <PostBody html={post.content} />
            <PostPromo />
            <PostTags post={post} shareUrl={shareUrl} imageUrl={imageUrl} />
            <Suspense fallback={<Skeleton className="mt-6 h-22 w-full rounded-lg" />}>
              <Adjacent post={post} />
            </Suspense>
            <Suspense fallback={<Skeleton className="mt-10 h-80 w-full rounded-lg" />}>
              <Related post={post} />
            </Suspense>
            <section id="comments" aria-label={blogContent.comments.title} className="mt-10 scroll-mt-[calc(var(--app-header-h)+1rem)] laptop:mt-10">
              <CommentComposer postId={post.id} />
              <Suspense fallback={<CommentsSkeleton />}>
                <Comments postId={post.id} />
              </Suspense>
            </section>
          </article>
          <aside aria-label="Blog" className="min-w-0 border-t border-border pt-2 laptop:border-t-0 laptop:pt-0">
            <Suspense fallback={<BlogSidebarSkeleton />}>
              <Sidebar />
            </Suspense>
          </aside>
        </div>
      </Container>
    </>
  );
}

function PostPageSkeleton() {
  return (
    <>
      <header data-app-header="post" className="sticky top-0 z-40 h-[calc(3.75rem+1px+env(safe-area-inset-top))] border-b border-border bg-background laptop:hidden" />
      <PageHeroFrame laptopOnly>
        <Skeleton className="h-5 w-72 bg-background/20" />
      </PageHeroFrame>
      <Container className="pb-section laptop:pt-8 laptop:pb-20">
        <div role="status" aria-label="Loading post" className="grid grid-cols-[minmax(0,1fr)] gap-10 laptop:grid-cols-[minmax(0,1fr)_25rem] laptop:gap-12">
          <div className="flex flex-col gap-5">
            <Skeleton className="-mx-gutter aspect-[872/600] rounded-none laptop:mx-0 laptop:rounded-lg" />
            <Skeleton className="h-5 w-64" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-12.5 w-72" />
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
          <BlogSidebarSkeleton className="hidden laptop:flex" />
        </div>
      </Container>
    </>
  );
}

async function Adjacent({ post }: { post: PostDetail }) {
  const { prev, next } = await getAdjacentPosts(post.id, post.date);
  return <PostPrevNext prev={prev} next={next} />;
}

async function Related({ post }: { post: PostDetail }) {
  return <RelatedPosts posts={await getRelatedPosts(post.id, post.categoryId, 3)} />;
}

async function Sidebar() {
  return <BlogSidebar data={await getBlogSidebar()} />;
}

async function Comments({ postId }: { postId: string }) {
  const first = await getPostComments(postId, 1);
  const c = blogContent.comments;
  return (
    <div className="mt-10 flex flex-col laptop:mt-10">
      <h2 className="text-h3 font-medium text-foreground">{c.title}</h2>
      {first.comments.length === 0 ? (
        <p className="mt-4 text-copy text-muted-foreground">{c.empty}</p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {first.comments.map((comment) => (
            <li key={comment.id}>
              <CommentItem comment={comment} />
            </li>
          ))}
        </ul>
      )}
      <CommentListMore postId={postId} hasMore={first.hasMore} />
    </div>
  );
}

function CommentsSkeleton() {
  return (
    <div aria-hidden className="mt-10 flex flex-col gap-6">
      <Skeleton className="h-8 w-40" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
