"use client";

import { CirclePlusIcon, SearchIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { hasPostFilters, postParamsHref, type PostListParams } from "@/lib/admin/blog/params";
import { cn } from "@/lib/utils";

const ALL = "__all";
const iconBox = "tap-target grid size-11 shrink-0 place-items-center rounded-lg border transition-colors";

/**
 * Blog Posts toolbar (Product List.png toolbar): "Search posts" (debounced, ?q=),
 * Status and Category selects (URL state), "+" Add Post.
 */
export function PostListToolbar({
  params,
  categories,
  canWrite,
}: {
  params: PostListParams;
  categories: { name: string; slug: string }[];
  canWrite: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(params.q);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [urlQ, setUrlQ] = useState(params.q);
  if (urlQ !== params.q) {
    setUrlQ(params.q);
    setQ(params.q);
  }

  const go = (patch: Partial<PostListParams>) => startTransition(() => router.replace(postParamsHref(params, patch), { scroll: false }));
  const pushQuery = (value: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => value.trim() !== params.q && go({ q: value.trim() }), 300);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 laptop:flex-nowrap">
        <search className="relative min-w-0 flex-1 basis-full laptop:basis-auto" aria-busy={pending}>
          <label htmlFor="post-search" className="sr-only">
            Search posts by title or slug
          </label>
          <input
            id="post-search"
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              pushQuery(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && pushQuery(q)}
            placeholder="Search Posts"
            autoComplete="off"
            className="h-10 w-full rounded-lg bg-muted pr-11 pl-3 text-copy text-foreground outline-none placeholder:text-text-body focus-visible:ring-3 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
          />
          <SearchIcon aria-hidden className={cn("pointer-events-none absolute top-1/2 right-3 size-6 -translate-y-1/2 stroke-[1.5] text-foreground", pending && "animate-pulse")} />
        </search>
        <div className="flex min-w-0 flex-1 items-center gap-3 laptop:flex-none">
          <Filter
            label="Status"
            value={params.status}
            onChange={(v) => go({ status: v as PostListParams["status"] })}
            allLabel="All statuses"
            options={[
              { value: "published", label: "Published" },
              { value: "scheduled", label: "Scheduled" },
              { value: "draft", label: "Draft" },
            ]}
          />
          <Filter
            label="Category"
            value={params.category}
            onChange={(v) => go({ category: v })}
            allLabel="All categories"
            options={categories.map((c) => ({ value: c.slug, label: c.name }))}
          />
          {canWrite && (
            <Link
              href="/admin/blog/new"
              aria-label="Add post"
              title="Add post"
              className={cn(iconBox, "border-primary bg-primary text-primary-foreground hover:bg-primary-hover")}
            >
              <CirclePlusIcon aria-hidden className="size-6 stroke-[1.5]" />
            </Link>
          )}
        </div>
      </div>
      {hasPostFilters(params) && (
        <Link
          href={postParamsHref(params, { q: "", status: null, category: null })}
          replace
          scroll={false}
          className="tap-target inline-flex w-fit items-center gap-1 rounded-full bg-secondary px-3 py-1 text-caption font-medium text-secondary-foreground hover:bg-accent"
        >
          Clear filters <XIcon aria-hidden className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

function Filter({
  label,
  value,
  onChange,
  options,
  allLabel,
}: {
  label: string;
  value: string | null;
  onChange: (v: string | null) => void;
  options: { value: string; label: string }[];
  allLabel: string;
}) {
  return (
    <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? null : v)}>
      <SelectTrigger aria-label={label} className="h-10 min-w-0 flex-1 laptop:w-44 laptop:flex-none">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
