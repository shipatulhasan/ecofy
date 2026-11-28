import type { PublicComment } from "@/lib/blog/types";
import { cn } from "@/lib/utils";
import { UserAvatarFallback } from "../../account/user-avatar-fallback";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** "26 Apr, 2021" (Single Blog.png). */
export const commentDate = (iso: string) => {
  const parts = fmt.formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month")}, ${get("year")}`;
};

/**
 * One comment (Single Blog.png "Comments"): 40 design-px initials avatar (guests
 * have no photo), name • date, body; approved replies indented one level under it.
 * No hooks, so the server list and the client "Load More" share it. Never shows email.
 */
export function CommentItem({ comment, reply }: { comment: PublicComment | Omit<PublicComment, "replies">; reply?: boolean }) {
  const replies = "replies" in comment ? comment.replies : [];
  return (
    <article className={cn("flex gap-3", !reply && "py-5 laptop:py-6")}>
      <span className="relative size-10 shrink-0 overflow-hidden rounded-full">
        <UserAvatarFallback name={comment.name} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex flex-wrap items-center gap-x-1.5 text-copy">
          <span className="font-medium text-foreground">{comment.name}</span>
          <span aria-hidden className="text-muted-foreground">•</span>
          <time dateTime={comment.date} className="text-muted-foreground">
            {commentDate(comment.date)}
          </time>
        </p>
        <p className="text-copy leading-relaxed whitespace-pre-line text-text-body laptop:text-muted-foreground">{comment.body}</p>
        {replies.length > 0 && (
          <ul className="mt-3 flex flex-col gap-4 border-l-2 border-border pl-4">
            {replies.map((r) => (
              <li key={r.id}>
                <CommentItem comment={r} reply />
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
