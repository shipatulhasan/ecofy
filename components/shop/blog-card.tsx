import { ArrowRightIcon, MessageSquareIcon, TagIcon, UserIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { BlogCardData } from "@/lib/blog/types";
import { blogContent } from "@/lib/config/blog";
import { Skeleton } from "@/components/ui/skeleton";
import { laptopSizes } from "@/lib/image-sizes";
import { cn } from "@/lib/utils";

const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/** Rail (Home, related posts) vs. list (/blog grid) image sizes below laptop. */
const SIZES = {
  rail: `${laptopSizes(424)}, (width >= 48rem) 288px, 252px`,
  list: `${laptopSizes(424)}, (width >= 48rem) 50vw, 100vw`,
} as const;

/**
 * Figma "Blog Card" 424×494 from laptop (Home Latest News, Blog_List.jpg grid):
 * 324-high photo with the date chip, meta line (category · By author · N Comments),
 * 2-line title (brand-dark on hover) and "Read More →". No excerpt (the PNGs have none).
 *
 * Below laptop:
 * - `rail` (default): the app's compact news card (designs/mobile/HomeFeed.dc.html),
 *   128 design-px photo, one meta line.
 * - `list`: full-width card for the /blog list, photo on top at the desktop ratio.
 */
export function BlogCard({
  post,
  variant = "rail",
  imageLoading,
  hideAuthor,
  className,
}: {
  post: BlogCardData;
  variant?: "rail" | "list";
  /** Narrow cards (Related Posts in the 872 column): category + comments only. */
  hideAuthor?: boolean;
  imageLoading?: "eager" | "lazy";
  className?: string;
}) {
  const date = new Date(post.date);
  const list = variant === "list";
  const t = blogContent.card;
  return (
    <article
      className={cn(
        "group/blog press-card relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-dropdown laptop:rounded-lg",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden bg-muted laptop:aspect-[424/324] laptop:h-auto", list ? "aspect-[424/324]" : "h-32 tablet:h-36")}>
        {post.image && (
          <Image
            src={post.image.url}
            alt=""
            fill
            sizes={SIZES[variant]}
            loading={imageLoading}
            placeholder={post.image.blurDataURL ? "blur" : "empty"}
            blurDataURL={post.image.blurDataURL ?? undefined}
            className="object-cover transition-[scale] duration-700 ease-out motion-safe:laptop:group-hover/blog:scale-105"
          />
        )}
        <time
          dateTime={post.date}
          className={cn(
            "absolute flex flex-col items-center justify-center rounded-lg bg-background leading-tight laptop:bottom-6 laptop:left-6 laptop:size-14.5 laptop:rounded-sm laptop:bg-background/90 laptop:py-0",
            list ? "bottom-4 left-4 size-13" : "bottom-2.5 left-2.5 w-11 py-1",
          )}
        >
          <span className={cn("font-semibold text-foreground laptop:text-h4 laptop:font-medium", list ? "text-lg" : "text-[0.9375rem]")}>
            {date.getUTCDate()}
          </span>
          <span
            className={cn(
              "tracking-wide text-text-subtle uppercase laptop:text-caption laptop:text-muted-foreground",
              list ? "text-[0.625rem]" : "text-[0.5625rem]",
            )}
          >
            {monthFmt.format(date)}
          </span>
        </time>
      </div>
      <div className={cn("flex flex-1 flex-col laptop:gap-2 laptop:p-6", list ? "gap-2 p-4" : "gap-1.5 p-3")}>
        <ul
          className={cn(
            // One line, as in the PNG: a long author name truncates instead of wrapping.
            "flex min-w-0 flex-nowrap gap-y-1 whitespace-nowrap text-text-subtle laptop:gap-x-4 laptop:text-copy laptop:text-text-body",
            list ? "gap-x-3 text-caption" : "gap-x-1 text-[0.6875rem]",
          )}
        >
          <li className="flex shrink-0 items-center gap-1">
            <TagIcon aria-hidden className={cn("size-4 text-muted-foreground laptop:block", !list && "hidden")} />
            {post.category.name}
          </li>
          <li className={cn("flex min-w-0 items-center gap-1", hideAuthor && "hidden")}>
            {!list && <span aria-hidden className="laptop:hidden">·</span>}
            <UserIcon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground laptop:block", !list && "hidden")} />
            <span className="truncate">
              <span className="text-muted-foreground">{t.by}</span> {post.author}
            </span>
          </li>
          <li className="flex shrink-0 items-center gap-1">
            {!list && <span aria-hidden className="laptop:hidden">·</span>}
            <MessageSquareIcon aria-hidden className={cn("size-4 text-muted-foreground laptop:block", !list && "hidden")} />
            {t.comments(post.comments)}
          </li>
        </ul>
        <h3
          className={cn(
            "line-clamp-2 font-medium text-foreground transition-colors group-hover/blog:text-brand-dark laptop:text-[1.125rem] laptop:leading-normal",
            list ? "text-base leading-snug" : "text-copy leading-[1.35]",
          )}
        >
          <Link href={post.href} data-slot="card-link" transitionTypes={["nav-forward"]} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <span
          aria-hidden
          className={cn(
            "mt-auto inline-flex items-center gap-1 font-semibold text-primary-strong laptop:gap-3 laptop:pt-2 laptop:text-lead laptop:text-primary",
            list ? "pt-1 text-copy" : "text-caption",
          )}
        >
          {t.readMore} <ArrowRightIcon className="size-3.5 transition-transform duration-300 laptop:size-5 motion-safe:group-hover/blog:translate-x-1" />
        </span>
      </div>
    </article>
  );
}

/** Card-shaped skeleton (same box as the card at every layer). */
export function BlogCardSkeleton({ variant = "rail" }: { variant?: "rail" | "list" }) {
  const list = variant === "list";
  return (
    <div aria-hidden className="flex h-full flex-col overflow-hidden rounded-2xl border border-border laptop:rounded-lg">
      <Skeleton className={cn("rounded-none laptop:aspect-[424/324] laptop:h-auto", list ? "aspect-[424/324]" : "h-32 tablet:h-36")} />
      <div className={cn("flex flex-col gap-2 laptop:gap-3 laptop:p-6", list ? "p-4" : "p-3")}>
        <Skeleton className="h-3.5 w-3/4 laptop:h-5" />
        <Skeleton className="h-4 w-full laptop:h-5.5" />
        <Skeleton className="h-4 w-2/3 laptop:h-5.5" />
        <Skeleton className="mt-1 h-4 w-24 laptop:mt-3 laptop:h-5" />
      </div>
    </div>
  );
}
