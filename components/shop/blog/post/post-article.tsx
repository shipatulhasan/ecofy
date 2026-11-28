import { ArrowLeftIcon, ArrowRightIcon, MessageSquareIcon, TagIcon, UserIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Rail, RailItem } from "@/components/shared/rail";
import { PostContent } from "@/lib/blog/content";
import type { BlogCardData, PostDetail } from "@/lib/blog/types";
import { blogHref, DEFAULT_BLOG_FILTERS } from "@/lib/blog-params";
import { blogContent } from "@/lib/config/blog";
import { laptopSizes } from "@/lib/image-sizes";
import { cn } from "@/lib/utils";
import { UserAvatarFallback } from "../../account/user-avatar-fallback";
import { BlogCard } from "../../blog-card";
import { ShareButtons } from "../../product/share-buttons";

const t = blogContent.post;
const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/** "4 April, 2021" (Single Blog.png author row). */
function authorDate(iso: string) {
  const p = longDate.formatToParts(new Date(iso));
  const get = (k: string) => p.find((x) => x.type === k)?.value ?? "";
  return `${get("day")} ${get("month")}, ${get("year")}`;
}

/**
 * Single Blog.png main column (872 design-px), top to bottom: cover (872×600),
 * meta line, title, author row + share icons, divider, body. Below laptop the cover
 * is full-bleed and the body uses the 16px / 1.6 reading size (`.post-prose`).
 */
export function PostArticleHeader({ post, shareUrl, imageUrl }: { post: PostDetail; shareUrl: string; imageUrl?: string }) {
  return (
    <header className="flex flex-col">
      {post.image && (
        <div className="relative -mx-gutter aspect-[872/600] overflow-hidden bg-muted laptop:mx-0 laptop:rounded-lg">
          <Image
            src={post.image.url}
            alt={post.image.alt}
            fill
            preload
            sizes={`${laptopSizes(872)}, 100vw`}
            placeholder={post.image.blurDataURL ? "blur" : "empty"}
            blurDataURL={post.image.blurDataURL ?? undefined}
            className="object-cover"
          />
        </div>
      )}
      <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-copy text-text-body laptop:mt-8">
        <li>
          <Link href={blogHref(DEFAULT_BLOG_FILTERS, { category: post.category.slug })} className="tap-target flex items-center gap-1.5 hover:text-brand-dark">
            <TagIcon aria-hidden className="size-4.5 text-primary" />
            {post.category.name}
          </Link>
        </li>
        <li className="flex items-center gap-1.5">
          <UserIcon aria-hidden className="size-4.5 text-primary" />
          {blogContent.card.by} {post.author}
        </li>
        <li>
          <a href="#comments" className="tap-target flex items-center gap-1.5 hover:text-brand-dark">
            <MessageSquareIcon aria-hidden className="size-4.5 text-primary" />
            {blogContent.card.comments(post.comments)}
          </a>
        </li>
      </ul>
      <h1 className="mt-2 text-h2 leading-[1.35] font-medium text-foreground laptop:mt-3 laptop:leading-[1.4]">{post.title}</h1>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5 laptop:mt-6 laptop:pb-6">
        <div className="flex items-center gap-3">
          <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-muted laptop:size-12.5">
            {post.authorImage ? (
              <Image src={post.authorImage} alt="" fill sizes="3.125rem" className="object-cover" />
            ) : (
              <UserAvatarFallback name={post.author} />
            )}
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="text-base font-medium text-foreground">{post.author}</p>
            <p className="text-copy text-muted-foreground">
              <time dateTime={post.date}>{authorDate(post.date)}</time>
              <span aria-hidden> • </span>
              {t.minRead(post.readingMinutes)}
            </p>
          </div>
        </div>
        <ShareButtons url={shareUrl} title={post.title} image={imageUrl} label={null} copyLink className="hidden laptop:flex" />
      </div>
    </header>
  );
}

export function PostBody({ html }: { html: string }) {
  return <PostContent html={html} className="post-prose mt-5 laptop:mt-6" />;
}

/**
 * Single Blog.png promo under the body (872×250, dark): eyebrow, title, "Shop Now"
 * on the left, the round "Up to 56% Off" badge, produce photo on the right (crop
 * `banners/blog-promo-bg`, text removed). Below laptop: copy stacked over the
 * photo's dark left side, badge inline.
 */
export function PostPromo() {
  const p = blogContent.promo;
  return (
    <aside aria-label={p.title} className="group/promo relative isolate mt-8 overflow-hidden rounded-2xl bg-footer text-primary-foreground laptop:mt-6 laptop:aspect-[872/250] laptop:rounded-lg">
      <Image
        src={p.image.url}
        alt=""
        fill
        sizes={`${laptopSizes(872)}, 100vw`}
        className="-z-10 object-cover object-right transition-[scale] duration-700 motion-safe:laptop:group-hover/promo:scale-105"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-footer via-footer/85 to-transparent laptop:hidden" />
      <div className="flex h-full flex-col items-start gap-1 p-5 laptop:flex-row laptop:items-center laptop:gap-0 laptop:px-14 laptop:py-0">
        <div className="flex flex-col items-start gap-1 laptop:w-60">
          <p className="text-caption font-medium tracking-wide text-muted-foreground uppercase laptop:text-copy">{p.eyebrow}</p>
          <p className="text-2xl font-semibold laptop:text-[2.5rem] laptop:leading-tight">{p.title}</p>
          <p className="text-copy laptop:hidden">
            {p.highlight.lead} <span className="font-semibold text-warning">{p.highlight.value}</span> {p.highlight.trail}
          </p>
          <Link
            href={p.cta.href}
            className="group/cta press mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-copy font-semibold text-on-primary transition-colors hover:bg-brand-light laptop:mt-6 laptop:h-11.25 laptop:gap-3 laptop:px-8 laptop:text-primary-foreground laptop:hover:bg-brand-dark"
          >
            {p.cta.label}
            <span className="sr-only">: {p.title}</span>
            <ArrowRightIcon aria-hidden className="size-4 transition-transform duration-300 laptop:size-5 motion-safe:group-hover/cta:translate-x-1" />
          </Link>
        </div>
        <p className="hidden size-22.5 flex-col items-center justify-center rounded-full bg-foreground text-center leading-tight laptop:flex">
          <span className="text-caption tracking-wide text-muted-foreground uppercase">{p.highlight.lead}</span>
          <span className="text-h4 font-semibold text-warning">{p.highlight.value}</span>
          <span className="text-copy text-muted-foreground">{p.highlight.trail}</span>
        </p>
      </div>
    </aside>
  );
}

/** Added beyond the PNG: tags (→ /blog?tag=) and the share row below laptop. */
export function PostTags({ post, shareUrl, imageUrl }: { post: PostDetail; shareUrl: string; imageUrl?: string }) {
  return (
    <div className="mt-8 flex flex-col gap-4 border-y border-border py-5 laptop:flex-row laptop:items-center laptop:justify-between">
      {post.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-copy text-text-body">{t.tags}</span>
          <ul className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag.slug}>
                <Link
                  href={blogHref(DEFAULT_BLOG_FILTERS, { tag: tag.slug })}
                  className="press tap-target inline-flex h-9 items-center rounded-full bg-muted-strong px-4 text-copy text-foreground transition-colors hover:bg-secondary hover:text-brand-dark laptop:h-8.25"
                >
                  {tag.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ShareButtons url={shareUrl} title={post.title} image={imageUrl} label={t.share} copyLink className="laptop:hidden" />
    </div>
  );
}

/** Added beyond the PNG: previous (older) / next (newer) post. */
export function PostPrevNext({ prev, next }: { prev: BlogCardData | null; next: BlogCardData | null }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="More posts" className="mt-6 grid gap-3 tablet:grid-cols-2 laptop:gap-6">
      {prev ? <Adjacent post={prev} label={t.previous} dir="prev" /> : <span />}
      {next && <Adjacent post={next} label={t.next} dir="next" />}
    </nav>
  );
}

function Adjacent({ post, label, dir }: { post: BlogCardData; label: string; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ArrowLeftIcon : ArrowRightIcon;
  return (
    <Link
      href={post.href}
      rel={dir}
      transitionTypes={[dir === "prev" ? "nav-back" : "nav-forward"]}
      className={cn(
        "group/adj press flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:border-primary",
        dir === "next" && "tablet:flex-row-reverse tablet:text-right",
      )}
    >
      <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
        {post.image && <Image src={post.image.url} alt="" fill sizes="4rem" className="object-cover" />}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className={cn("flex items-center gap-1 text-caption text-muted-foreground", dir === "next" && "tablet:justify-end")}>
          {dir === "prev" && <Icon aria-hidden className="size-3.5" />}
          {label}
          {dir === "next" && <Icon aria-hidden className="size-3.5" />}
        </span>
        <span className="line-clamp-2 text-copy font-medium text-foreground group-hover/adj:text-brand-dark">{post.title}</span>
      </span>
    </Link>
  );
}

/** Added beyond the PNG: 3 related posts (same category first). Rail below laptop, 3 columns from laptop. */
export function RelatedPosts({ posts }: { posts: BlogCardData[] }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="related-posts" className="mt-10 flex flex-col gap-4 laptop:mt-12 laptop:gap-6">
      <h2 id="related-posts" className="text-h3 font-medium text-foreground">
        {t.related}
      </h2>
      <Rail size="card" laptop="grid" className="laptop:grid-cols-3 laptop:gap-6">
        {posts.map((p) => (
          <RailItem key={p.id}>
            <BlogCard post={p} hideAuthor />
          </RailItem>
        ))}
      </Rail>
    </section>
  );
}
