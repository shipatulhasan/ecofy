"use client";

import { EllipsisIcon, EyeIcon, FileTextIcon, MessageSquareIcon, NewspaperIcon, SendIcon, SquarePenIcon, Trash2Icon, UndoIcon, XIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusChip } from "@/components/shared/status-chip";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { bulkSetPostStatus, deletePosts } from "@/lib/actions/admin-blog";
import { hasPostFilters, postParamsHref, type PostListParams } from "@/lib/admin/blog/params";
import { formatDhaka } from "@/lib/admin/date-range";
import type { StatusTone } from "@/lib/orders/status";
import type { AdminPostPage, AdminPostRow } from "@/lib/queries/admin/blog";
import { cn } from "@/lib/utils";
import { ListPagination } from "../products/list/pagination";
import { DeleteDialog } from "../products/list/row-actions";
import { useProductAction as useAdminAction } from "../products/list/use-product-action";

export const POST_STATUS_CHIP: Record<AdminPostRow["status"], { label: string; tone: StatusTone }> = {
  PUBLISHED: { label: "Published", tone: "success" },
  SCHEDULED: { label: "Scheduled", tone: "info" },
  DRAFT: { label: "Draft", tone: "neutral" },
};

const icon = "tap-target grid size-8 place-items-center rounded-md text-text-body transition-colors hover:bg-muted hover:text-foreground";

/**
 * Blog Posts table (laptop+, Product List.png styling: mint header, 70-high rows)
 * and cards below laptop. Columns: cover + title, category, status, date, author,
 * comments, actions. Row selection drives the bulk bar: Publish, Unpublish, Delete.
 */
export function PostListView({ params, page, canWrite }: { params: PostListParams; page: AdminPostPage; canWrite: boolean }) {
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
  const toggleAll = (on: boolean) => setSelected(on ? new Set(ids) : new Set());

  if (page.rows.length === 0) return <EmptyState params={params} canWrite={canWrite} />;

  return (
    <div className="mt-6">
      <p aria-live="polite" className="sr-only">
        {page.total} posts, page {page.page} of {page.pages}
      </p>

      <div className="hidden overflow-x-auto rounded-lg border border-border laptop:block">
        <table className="w-full min-w-250 table-fixed text-left text-copy text-foreground">
          <colgroup>
            <col className="w-12" />
            <col className="w-[30%]" />
            <col />
            <col className="w-28" />
            <col className="w-28" />
            <col />
            <col className="w-36" />
            <col className="w-30" />
          </colgroup>
          <thead className="bg-secondary">
            <tr className="h-12.5">
              <th scope="col" className="pl-3">
                {canWrite && (
                  <Checkbox
                    aria-label="Select all posts on this page"
                    checked={all ? true : live.size > 0 ? "indeterminate" : false}
                    onCheckedChange={(v) => toggleAll(v === true)}
                    className="size-5 rounded border-foreground/60 bg-card"
                  />
                )}
              </th>
              {["Post", "Category", "Status", "Date", "Author", "Comments", "Action"].map((h) => (
                <th key={h} scope="col" className="px-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {page.rows.map((r) => (
              <tr key={r.id} className={cn("h-17.5 transition-colors", live.has(r.id) && "bg-secondary/40")}>
                <td className="pl-3">
                  {canWrite && (
                    <Checkbox
                      aria-label={`Select ${r.title}`}
                      checked={live.has(r.id)}
                      onCheckedChange={(v) => toggle(r.id, v === true)}
                      className="size-5 rounded border-foreground/60"
                    />
                  )}
                </td>
                <td className="px-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Cover row={r} />
                    <div className="min-w-0 leading-5.25">
                      <Link href={`/admin/blog/${r.id}`} className="block truncate font-medium hover:text-primary" title={r.title}>
                        {r.title}
                      </Link>
                      <span className="block truncate text-caption text-muted-foreground">/blog/{r.slug}</span>
                    </div>
                  </div>
                </td>
                <td className="truncate px-3" title={r.category.name}>
                  {r.category.name}
                </td>
                <td className="px-3">
                  <StatusChip tone={POST_STATUS_CHIP[r.status].tone} className="h-7.25 px-2.5 text-copy">
                    {POST_STATUS_CHIP[r.status].label}
                  </StatusChip>
                </td>
                <td className="px-3 leading-5">
                  <PostDate row={r} />
                </td>
                <td className="truncate px-3 text-text-body" title={r.author}>
                  {r.author}
                </td>
                <td className="px-3">
                  <Comments row={r} />
                </td>
                <td className="px-2">
                  <RowActions row={r} canWrite={canWrite} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="laptop:hidden">
        {canWrite && (
          <label className="flex min-h-11 items-center gap-3 px-1 text-copy text-text-body">
            <Checkbox checked={all ? true : live.size > 0 ? "indeterminate" : false} onCheckedChange={(v) => toggleAll(v === true)} className="size-5" />
            Select all on this page
          </label>
        )}
        <ul className="grid gap-3 tablet:grid-cols-2">
          {page.rows.map((r) => (
            <li key={r.id} className={cn("flex gap-3 rounded-xl border border-border p-3", live.has(r.id) && "border-primary bg-secondary/40")}>
              {canWrite && (
                <Checkbox aria-label={`Select ${r.title}`} checked={live.has(r.id)} onCheckedChange={(v) => toggle(r.id, v === true)} className="mt-3 size-5" />
              )}
              <Cover row={r} className="h-16 w-20" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/admin/blog/${r.id}`} className="line-clamp-2 min-w-0 text-copy font-medium text-foreground">
                    {r.title}
                  </Link>
                  <RowActions row={r} canWrite={canWrite} compact />
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StatusChip tone={POST_STATUS_CHIP[r.status].tone}>{POST_STATUS_CHIP[r.status].label}</StatusChip>
                  <Comments row={r} />
                </div>
                <span className="text-caption text-muted-foreground">
                  {r.category.name} · {r.author} · <PostDate row={r} inline />
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {canWrite && live.size > 0 && <BulkBar ids={[...live]} rows={page.rows} onDone={() => setSelected(new Set())} />}

      <ListPagination page={page.page} pages={page.pages} href={(n) => postParamsHref(params, { page: n })} />
    </div>
  );
}

function Cover({ row, className }: { row: AdminPostRow; className?: string }) {
  return (
    <span className={cn("relative grid h-10.5 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted", className)}>
      {row.image ? (
        <Image
          src={row.image.url}
          alt=""
          fill
          sizes="80px"
          placeholder={row.image.blurDataURL ? "blur" : "empty"}
          blurDataURL={row.image.blurDataURL ?? undefined}
          className="object-cover"
        />
      ) : (
        <FileTextIcon aria-hidden className="size-1/2 text-muted-foreground" />
      )}
    </span>
  );
}

/** Published: publish time. Scheduled: when it goes live. Draft: last edit. Asia/Dhaka. */
function PostDate({ row, inline }: { row: AdminPostRow; inline?: boolean }) {
  const at = row.status === "DRAFT" || !row.publishedAt ? row.updatedAt : row.publishedAt;
  const lead = row.status === "SCHEDULED" ? "Goes live" : row.status === "DRAFT" ? "Edited" : null;
  if (inline) return <>{`${lead ? `${lead} ` : ""}${formatDhaka(at, "MM/dd/yy, h:mm A")}`}</>;
  return (
    <>
      {lead && <span className="block text-caption text-muted-foreground">{lead}</span>}
      {formatDhaka(at, "MM/dd/yy")}
      <br />
      at {formatDhaka(at, "h:mm A")}
    </>
  );
}

function Comments({ row }: { row: AdminPostRow }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-text-body" title={`${row.comments} approved, ${row.pendingComments} pending`}>
      <MessageSquareIcon aria-hidden className="size-4" />
      {row.comments}
      {row.pendingComments > 0 && (
        <Link
          href={`/admin/blog/comments?q=${encodeURIComponent(row.title)}`}
          className="rounded-full bg-warning-soft px-1.5 text-caption font-medium whitespace-nowrap text-warning-strong hover:underline"
        >
          +{row.pendingComments} pending
        </Link>
      )}
    </span>
  );
}

function RowActions({ row, canWrite, compact }: { row: AdminPostRow; canWrite: boolean; compact?: boolean }) {
  const { run, pending } = useAdminAction();
  const [confirm, setConfirm] = useState(false);
  const setStatus = (status: "PUBLISHED" | "DRAFT") =>
    run(() => bulkSetPostStatus({ ids: [row.id], status }), () => (status === "PUBLISHED" ? "Published" : "Moved to drafts"));
  const viewable = row.status === "PUBLISHED";
  return (
    <div className="flex shrink-0 items-center gap-1">
      {!compact && viewable && (
        <a href={`/blog/${row.slug}`} target="_blank" rel="noreferrer" aria-label={`View ${row.title} on the store`} title="View on store" className={icon}>
          <EyeIcon aria-hidden className="size-5 stroke-[1.5]" />
        </a>
      )}
      {!compact && (
        <Link href={`/admin/blog/${row.id}`} aria-label={`${canWrite ? "Edit" : "Open"} ${row.title}`} title={canWrite ? "Edit" : "Open"} className={icon}>
          <SquarePenIcon aria-hidden className="size-5 stroke-[1.5]" />
        </Link>
      )}
      {canWrite && (
        <DropdownMenu>
          <DropdownMenuTrigger aria-label={`More actions for ${row.title}`} className={icon} disabled={pending}>
            <EllipsisIcon aria-hidden className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            {compact && (
              <>
                <DropdownMenuItem asChild>
                  <Link href={`/admin/blog/${row.id}`}>
                    <SquarePenIcon aria-hidden /> Edit
                  </Link>
                </DropdownMenuItem>
                {viewable && (
                  <DropdownMenuItem asChild>
                    <a href={`/blog/${row.slug}`} target="_blank" rel="noreferrer">
                      <EyeIcon aria-hidden /> View on store
                    </a>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
              </>
            )}
            {row.status !== "PUBLISHED" && (
              <DropdownMenuItem onSelect={() => setStatus("PUBLISHED")}>
                <SendIcon aria-hidden /> {row.status === "SCHEDULED" ? "Publish now" : "Publish"}
              </DropdownMenuItem>
            )}
            {row.status !== "DRAFT" && (
              <DropdownMenuItem onSelect={() => setStatus("DRAFT")}>
                <UndoIcon aria-hidden /> Unpublish
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirm(true)}>
              <Trash2Icon aria-hidden /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <DeleteDialog
        open={confirm}
        onOpenChange={setConfirm}
        names={[row.title]}
        kind="post"
        onConfirm={() => run(() => deletePosts({ ids: [row.id] }), () => "Post deleted")}
      />
    </div>
  );
}

function BulkBar({ ids, rows, onDone }: { ids: string[]; rows: AdminPostRow[]; onDone: () => void }) {
  const { run, pending } = useAdminAction();
  const [confirm, setConfirm] = useState(false);
  const names = rows.filter((r) => ids.includes(r.id)).map((r) => r.title);
  const n = ids.length;
  const status = (s: "PUBLISHED" | "DRAFT") =>
    run(
      () => bulkSetPostStatus({ ids, status: s }),
      (d) => `${s === "PUBLISHED" ? "Published" : "Unpublished"} ${d.updated} post${d.updated === 1 ? "" : "s"}`,
      onDone,
    );
  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="sticky bottom-(--app-bottom-safe) z-10 mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-lg"
    >
      <span className="mr-auto flex items-center gap-2 text-copy font-bold text-foreground">
        <button type="button" aria-label="Clear selection" onClick={onDone} className="tap-target grid size-8 place-items-center rounded-md hover:bg-muted">
          <XIcon aria-hidden className="size-4" />
        </button>
        {n} selected
      </span>
      <Button size="lg" className="h-10 px-4" disabled={pending} onClick={() => status("PUBLISHED")}>
        Publish
      </Button>
      <Button size="lg" variant="outline" className="h-10 px-4" disabled={pending} onClick={() => status("DRAFT")}>
        Unpublish
      </Button>
      <Button size="lg" variant="destructive" className="h-10 px-4" disabled={pending} onClick={() => setConfirm(true)}>
        Delete
      </Button>
      <DeleteDialog
        open={confirm}
        onOpenChange={setConfirm}
        names={names}
        kind="post"
        onConfirm={() => run(() => deletePosts({ ids }), (d) => `Deleted ${d.deleted} post${d.deleted === 1 ? "" : "s"}`, onDone)}
      />
    </div>
  );
}

function EmptyState({ params, canWrite }: { params: PostListParams; canWrite: boolean }) {
  const filtered = hasPostFilters(params);
  return (
    <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center">
      <NewspaperIcon aria-hidden className="size-10 text-muted-foreground" />
      <h2 className="text-h3 text-foreground">{filtered ? "No posts match" : "No posts yet"}</h2>
      <p className="max-w-sm text-copy text-muted-foreground">
        {filtered ? "Try another search or clear the filters." : "Write your first post and it will show up here."}
      </p>
      {filtered ? (
        <Button asChild variant="outline" className="h-10 px-4">
          <Link href={postParamsHref(params, { q: "", status: null, category: null })}>Clear filters</Link>
        </Button>
      ) : (
        canWrite && (
          <Button asChild className="h-10 px-4">
            <Link href="/admin/blog/new">Add post</Link>
          </Button>
        )
      )}
    </div>
  );
}
