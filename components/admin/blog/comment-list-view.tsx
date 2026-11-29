"use client";

import { CheckIcon, ExternalLinkIcon, MessageSquareReplyIcon, MessagesSquareIcon, SearchIcon, ShieldAlertIcon, Trash2Icon, UndoIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { AdaptiveSheet } from "@/components/shared/adaptive-sheet";
import { StatusChip } from "@/components/shared/status-chip";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { moderateComments, replyToComment } from "@/lib/actions/admin-blog";
import { commentParamsHref, type CommentListParams, type CommentStatusParam } from "@/lib/admin/blog/params";
import { formatDhaka } from "@/lib/admin/date-range";
import type { StatusTone } from "@/lib/orders/status";
import type { AdminCommentPage, AdminCommentRow } from "@/lib/queries/admin/blog";
import { cn } from "@/lib/utils";
import { fieldInput } from "../products/form/fields";
import { ListPagination } from "../products/list/pagination";
import { DeleteDialog } from "../products/list/row-actions";
import { useProductAction as useAdminAction } from "../products/list/use-product-action";

const CHIP: Record<AdminCommentRow["status"], { label: string; tone: StatusTone }> = {
  PENDING: { label: "Pending", tone: "warning" },
  APPROVED: { label: "Approved", tone: "success" },
  SPAM: { label: "Spam", tone: "danger" },
};
const TABS: { key: CommentStatusParam; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "spam", label: "Spam" },
  { key: "all", label: "All" },
];
type Action = "approve" | "spam" | "pending" | "delete";
const DONE: Record<Action, string> = { approve: "Approved", spam: "Marked as spam", pending: "Moved back to pending", delete: "Deleted" };
const icon = "tap-target grid size-8 place-items-center rounded-md text-text-body transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40";

/**
 * Blog → Comments moderation (no PNG: Product List.png styling). Tabs Pending (the
 * queue, oldest first) / Approved / Spam / All with counts, search (name, email,
 * text, post), bulk Approve / Spam / Delete, per-row actions and a staff reply
 * (published at once under an approved comment). Emails are visible to staff only.
 */
export function CommentListView({ params, page, canWrite }: { params: CommentListParams; page: AdminCommentPage; canWrite: boolean }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const ids = useMemo(() => page.rows.map((r) => r.id), [page.rows]);
  const live = useMemo(() => new Set([...selected].filter((id) => ids.includes(id))), [selected, ids]);
  const all = ids.length > 0 && live.size === ids.length;
  const toggle = (id: string, on: boolean) =>
    setSelected((s) => {
      const next = new Set(s);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 laptop:flex-row laptop:items-center laptop:justify-between">
        <nav aria-label="Comment status" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {TABS.map((t) => {
            const on = params.status === t.key;
            return (
              <Link
                key={t.key}
                href={commentParamsHref(params, { status: t.key })}
                aria-current={on ? "page" : undefined}
                replace
                scroll={false}
                className={cn(
                  "tap-target inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-copy font-medium transition-colors",
                  on ? "bg-secondary text-secondary-foreground" : "text-text-body hover:bg-muted",
                )}
              >
                {t.label}
                <span className={cn("rounded-full px-1.5 text-caption", on ? "bg-card" : "bg-muted")}>{page.counts[t.key]}</span>
              </Link>
            );
          })}
        </nav>
        <CommentSearch params={params} />
      </div>

      {page.rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center">
          <MessagesSquareIcon aria-hidden className="size-10 text-muted-foreground" />
          <h2 className="text-h3 text-foreground">{params.q ? "No comments match" : params.status === "pending" ? "All caught up" : "No comments here"}</h2>
          <p className="max-w-sm text-copy text-muted-foreground">
            {params.status === "pending" && !params.q ? "New comments from the blog wait here until you approve them." : "Try another tab or search."}
          </p>
        </div>
      ) : (
        <>
          {canWrite && (
            <label className="flex min-h-11 w-fit items-center gap-3 px-1 text-copy text-text-body">
              <Checkbox
                checked={all ? true : live.size > 0 ? "indeterminate" : false}
                onCheckedChange={(v) => setSelected(v === true ? new Set(ids) : new Set())}
                className="size-5"
              />
              Select all on this page
            </label>
          )}
          <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
            {page.rows.map((r) => (
              <li key={r.id} className={cn("flex gap-3 p-4 transition-colors", live.has(r.id) && "bg-secondary/40")}>
                {canWrite && (
                  <Checkbox aria-label={`Select comment by ${r.name}`} checked={live.has(r.id)} onCheckedChange={(v) => toggle(r.id, v === true)} className="mt-0.5 size-5" />
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2 laptop:flex-row laptop:gap-6">
                  <div className="flex min-w-0 flex-col gap-0.5 laptop:w-56 laptop:shrink-0">
                    <span className="truncate font-medium text-foreground">{r.name}</span>
                    <a href={`mailto:${r.email}`} className="truncate text-caption text-primary hover:underline">
                      {r.email}
                    </a>
                    <span className="text-caption text-muted-foreground">
                      {formatDhaka(r.createdAt, "MM/dd/yy, h:mm A")}
                      {r.ip && ` · ${r.ip}`}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
                      <StatusChip tone={CHIP[r.status].tone}>{CHIP[r.status].label}</StatusChip>
                      <span>
                        on{" "}
                        <Link href={`/admin/blog/${r.post.id}`} className="font-medium text-foreground hover:text-primary">
                          {r.post.title}
                        </Link>
                      </span>
                      {r.parent && <span>· in reply to {r.parent.name}</span>}
                    </div>
                    <p className="text-copy whitespace-pre-line text-text-body">{r.body}</p>
                  </div>
                  {canWrite && <RowActions row={r} />}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {canWrite && live.size > 0 && <BulkBar ids={[...live]} onDone={() => setSelected(new Set())} />}
      <ListPagination page={page.page} pages={page.pages} href={(n) => commentParamsHref(params, { page: n })} />
    </div>
  );
}

function CommentSearch({ params }: { params: CommentListParams }) {
  const router = useRouter();
  const [q, setQ] = useState(params.q);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [urlQ, setUrlQ] = useState(params.q);
  if (urlQ !== params.q) {
    setUrlQ(params.q);
    setQ(params.q);
  }
  const push = (v: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => v.trim() !== params.q && start(() => router.replace(commentParamsHref(params, { q: v.trim() }), { scroll: false })), 300);
  };
  return (
    <search className="relative laptop:w-80" aria-busy={pending}>
      <label htmlFor="comment-search" className="sr-only">
        Search comments by name, email, text or post
      </label>
      <input
        id="comment-search"
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          push(e.target.value);
        }}
        placeholder="Search comments"
        autoComplete="off"
        className="h-10 w-full rounded-lg bg-muted pr-11 pl-3 text-copy text-foreground outline-none placeholder:text-text-body focus-visible:ring-3 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
      />
      <SearchIcon aria-hidden className={cn("pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-foreground", pending && "animate-pulse")} />
      {q && (
        <button type="button" aria-label="Clear search" onClick={() => (setQ(""), push(""))} className="sr-only focus:not-sr-only">
          <XIcon aria-hidden />
        </button>
      )}
    </search>
  );
}

function RowActions({ row }: { row: AdminCommentRow }) {
  const { run, pending } = useAdminAction();
  const [confirm, setConfirm] = useState(false);
  const act = (action: Action) => run(() => moderateComments({ ids: [row.id], action }), () => DONE[action]);
  return (
    <div className="flex shrink-0 items-start gap-1">
      {row.status !== "APPROVED" && (
        <button type="button" className={cn(icon, "text-success hover:text-success")} aria-label={`Approve comment by ${row.name}`} title="Approve" disabled={pending} onClick={() => act("approve")}>
          <CheckIcon aria-hidden className="size-5" />
        </button>
      )}
      {row.status !== "SPAM" && (
        <button type="button" className={icon} aria-label={`Mark comment by ${row.name} as spam`} title="Spam" disabled={pending} onClick={() => act("spam")}>
          <ShieldAlertIcon aria-hidden className="size-5" />
        </button>
      )}
      {row.status !== "PENDING" && (
        <button type="button" className={icon} aria-label={`Move comment by ${row.name} back to pending`} title="Back to pending" disabled={pending} onClick={() => act("pending")}>
          <UndoIcon aria-hidden className="size-5" />
        </button>
      )}
      {row.canReply && <ReplySheet row={row} />}
      {row.status === "APPROVED" && (
        <a href={`/blog/${row.post.slug}#comments`} target="_blank" rel="noreferrer" className={icon} aria-label="View on the blog" title="View on the blog">
          <ExternalLinkIcon aria-hidden className="size-4.5" />
        </a>
      )}
      <button type="button" className={cn(icon, "hover:text-sale")} aria-label={`Delete comment by ${row.name}`} title="Delete" disabled={pending} onClick={() => setConfirm(true)}>
        <Trash2Icon aria-hidden className="size-5 stroke-[1.5]" />
      </button>
      <DeleteDialog open={confirm} onOpenChange={setConfirm} names={[`comment by ${row.name}`]} kind="comment" onConfirm={() => act("delete")} />
    </div>
  );
}

function ReplySheet({ row }: { row: AdminCommentRow }) {
  const { run, pending } = useAdminAction();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const send = async () => {
    const ok = await run(() => replyToComment({ parentId: row.id, body }), () => "Reply published");
    if (ok) {
      setBody("");
      setOpen(false);
    }
  };
  return (
    <AdaptiveSheet
      open={open}
      onOpenChange={setOpen}
      title={`Reply to ${row.name}`}
      description="Published right away under the comment, with your name."
      trigger={
        <button type="button" className={icon} aria-label={`Reply to ${row.name}`} title="Reply">
          <MessageSquareReplyIcon aria-hidden className="size-5" />
        </button>
      }
      footer={
        <Button type="button" className="h-11 w-full" disabled={pending || body.trim().length < 2} onClick={send}>
          {pending ? "Publishing…" : "Publish reply"}
        </Button>
      }
    >
      <div className="flex flex-col gap-3 py-2">
        <blockquote className="rounded-lg bg-muted p-3 text-copy whitespace-pre-line text-text-body">{row.body}</blockquote>
        <label htmlFor={`reply-${row.id}`} className="text-copy font-medium text-foreground">
          Your reply
        </label>
        <textarea id={`reply-${row.id}`} value={body} onChange={(e) => setBody(e.target.value)} rows={5} maxLength={2000} className={cn(fieldInput, "h-auto py-3")} />
      </div>
    </AdaptiveSheet>
  );
}

function BulkBar({ ids, onDone }: { ids: string[]; onDone: () => void }) {
  const { run, pending } = useAdminAction();
  const [confirm, setConfirm] = useState(false);
  const n = ids.length;
  const act = (action: Action) => run(() => moderateComments({ ids, action }), (d) => `${DONE[action]}: ${d.updated}`, onDone);
  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="sticky bottom-(--app-bottom-safe) z-10 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-lg"
    >
      <span className="mr-auto flex items-center gap-2 text-copy font-bold text-foreground">
        <button type="button" aria-label="Clear selection" onClick={onDone} className="tap-target grid size-8 place-items-center rounded-md hover:bg-muted">
          <XIcon aria-hidden className="size-4" />
        </button>
        {n} selected
      </span>
      <Button size="lg" className="h-10 px-4" disabled={pending} onClick={() => act("approve")}>
        Approve
      </Button>
      <Button size="lg" variant="outline" className="h-10 px-4" disabled={pending} onClick={() => act("spam")}>
        Spam
      </Button>
      <Button size="lg" variant="destructive" className="h-10 px-4" disabled={pending} onClick={() => setConfirm(true)}>
        Delete
      </Button>
      <DeleteDialog open={confirm} onOpenChange={setConfirm} names={Array.from({ length: n }, (_, i) => `comment ${i + 1}`)} kind="comment" onConfirm={() => act("delete")} />
    </div>
  );
}
