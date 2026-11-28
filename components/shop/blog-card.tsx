import { ArrowRightIcon, MessageSquareIcon, TagIcon, UserIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { NewsPost } from "@/lib/config/home";
import { laptopSizes } from "@/lib/image-sizes";

const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/**
 * Latest News / Blog list card (Figma "Blog Card" 424×494). Below laptop, the app's
 * compact news card (designs/mobile/HomeFeed.dc.html): 128 design-px photo with the
 * date chip, one meta line, title and "Read More".
 */
export function BlogCard({ post }: { post: NewsPost }) {
  const date = new Date(post.date);
  return (
    <article className="group/blog relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-dropdown laptop:rounded-lg">
      <div className="relative h-32 overflow-hidden tablet:h-36 laptop:aspect-[424/324] laptop:h-auto">
        <Image
          src={post.image.url}
          alt=""
          fill
          sizes={`${laptopSizes(424)}, (width >= 48rem) 288px, 252px`}
          className="object-cover transition-[scale] duration-700 ease-out motion-safe:laptop:group-hover/blog:scale-105"
        />
        <time
          dateTime={post.date}
          className="absolute bottom-2.5 left-2.5 flex w-11 flex-col items-center justify-center rounded-lg bg-background py-1 leading-tight laptop:bottom-6 laptop:left-6 laptop:size-14.5 laptop:rounded-sm laptop:bg-background/90 laptop:py-0"
        >
          <span className="text-[0.9375rem] font-semibold text-foreground laptop:text-h4 laptop:font-medium">{date.getUTCDate()}</span>
          <span className="text-[0.5625rem] tracking-wide text-text-subtle uppercase laptop:text-caption laptop:text-muted-foreground">{monthFmt.format(date)}</span>
        </time>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 laptop:gap-2 laptop:p-6">
        <ul className="flex flex-wrap gap-x-1 gap-y-1 text-[0.6875rem] text-text-subtle laptop:gap-x-4 laptop:text-copy laptop:text-text-body">
          <li className="flex items-center gap-1">
            <TagIcon aria-hidden className="hidden size-4 text-muted-foreground laptop:block" />
            {post.tag}
          </li>
          <li className="flex items-center gap-1">
            <span aria-hidden className="laptop:hidden">·</span>
            <UserIcon aria-hidden className="hidden size-4 text-muted-foreground laptop:block" />
            <span className="text-muted-foreground">By</span> {post.author}
          </li>
          <li className="flex items-center gap-1">
            <span aria-hidden className="laptop:hidden">·</span>
            <MessageSquareIcon aria-hidden className="hidden size-4 text-muted-foreground laptop:block" />
            {post.comments} Comments
          </li>
        </ul>
        <h3 className="text-copy leading-[1.35] font-medium text-foreground transition-colors group-hover/blog:text-brand-dark laptop:text-[1.125rem] laptop:leading-normal">
          <Link href={post.href} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <span aria-hidden className="mt-auto inline-flex items-center gap-1 text-caption font-semibold text-primary-strong laptop:gap-3 laptop:pt-2 laptop:text-lead laptop:text-primary">
          Read More <ArrowRightIcon className="size-3.5 transition-transform laptop:size-5 duration-300 motion-safe:group-hover/blog:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
