"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClockIcon, ChevronDownIcon, CirclePlusIcon, ExternalLinkIcon, SaveIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { StatusChip } from "@/components/shared/status-chip";
import { useUnsavedChangesGuard } from "@/components/shared/use-unsaved-guard";
import { checkPostSlug, createPostCategoryInline, savePost } from "@/lib/actions/admin-blog";
import type { MediaItem } from "@/lib/admin/media";
import { slugify } from "@/lib/admin/products/rules";
import { postFormSchema, type PostFormData, type PostFormValues, type PostStatusValue } from "@/lib/validations/admin-blog";
import { cn } from "@/lib/utils";
import { Field, FieldError, fieldInput, FormCard } from "../products/form/fields";
import { CategoryPicker, CreatableSelect } from "../products/form/pickers";
import { CoverImageField } from "./cover-image-field";
import { POST_STATUS_CHIP } from "./post-list-view";
import { PostEditor } from "./post-editor";

type Category = { id: string; name: string };

/** ISO ↔ <input type="datetime-local"> (the browser's time zone). */
const toLocalInput = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

/**
 * Add / Edit Post (no admin PNG: Add Products.png's layout). Laptop+: Basic Details
 * (title, slug, excerpt, body, SEO) | Publish box, cover, category, tags. Below laptop:
 * one column, publishing first; actions pinned at the bottom.
 *
 * Actions: "Save draft"; the primary button is "Publish" (or "Update" once live), or
 * "Schedule" when the publish date is in the future. Cmd/Ctrl+S saves keeping the
 * current status. Leaving with unsaved changes asks first. The slug follows the
 * title until edited; a renamed slug of a published post keeps redirecting.
 */
export function PostForm({
  initial,
  initialCover,
  categories: initialCategories,
  tags,
  maxMb,
  canWrite,
  author,
  live,
}: {
  initial: PostFormValues;
  initialCover: MediaItem | null;
  categories: Category[];
  tags: string[];
  maxMb: number;
  canWrite: boolean;
  author: string;
  live: boolean;
}) {
  const router = useRouter();
  const isNew = !initial.id;
  const form = useForm<PostFormValues, unknown, PostFormData>({ resolver: zodResolver(postFormSchema), defaultValues: initial, mode: "onTouched" });
  const { register, control, formState, setValue, getValues, setError } = form;
  const errors = formState.errors;
  const [cover, setCover] = useState(initialCover);
  const [categories, setCategories] = useState(initialCategories);
  const [saving, startSaving] = useTransition();
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const savedStatus = useRef<PostStatusValue>(initial.status);

  const title = useWatch({ control, name: "title" });
  const slug = useWatch({ control, name: "slug" });
  const publishedAt = useWatch({ control, name: "publishedAt" });
  const excerpt = useWatch({ control, name: "excerpt" }) ?? "";
  // "Now" as of opening the form (render stays pure); the server re-checks at save time.
  const [openedAt] = useState(Date.now);
  const future = Boolean(publishedAt && new Date(publishedAt).getTime() > openedAt + 60_000);

  useEffect(() => {
    if (!slugTouched) setValue("slug", slugify(title ?? ""), { shouldDirty: true, shouldValidate: formState.isSubmitted });
  }, [title, slugTouched, setValue, formState.isSubmitted]);

  const submit = (status: PostStatusValue) => {
    if (!canWrite || saving) return;
    setValue("status", status, { shouldDirty: true });
    void form.handleSubmit(
      (data) =>
        startSaving(async () => {
          const res = await savePost(data);
          if (!res.ok) {
            const fields = Object.entries(res.fieldErrors ?? {}).filter(([, m]) => m?.length);
            for (const [key, messages] of fields) setError(key as FieldPath<PostFormValues>, { type: "server", message: messages![0] });
            toast.error(res.error);
            if (fields.length) scrollToFirstError();
            return;
          }
          savedStatus.current = res.data.status as PostStatusValue;
          form.reset({ ...getValues(), id: res.data.id, slug: res.data.slug, status: res.data.status as PostStatusValue, publishedAt: res.data.publishedAt });
          const s = res.data.status;
          toast.success(s === "PUBLISHED" ? "Saved and published" : s === "SCHEDULED" ? "Scheduled" : "Saved as draft", {
            description:
              s === "SCHEDULED"
                ? `Goes live ${new Date(res.data.publishedAt!).toLocaleString()}.`
                : s === "DRAFT"
                  ? "Not on the blog until you publish it."
                  : undefined,
            action: s === "PUBLISHED" ? { label: "View post", onClick: () => window.open(`/blog/${res.data.slug}`, "_blank", "noopener") } : undefined,
          });
          if (isNew) router.replace(`/admin/blog/${res.data.id}`);
          else router.refresh();
        }),
      () => {
        toast.error("Please fix the highlighted fields.");
        scrollToFirstError();
      },
    )();
  };
  const primary = () => submit(future ? "SCHEDULED" : "PUBLISHED");

  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        submitRef.current(isNew ? "DRAFT" : savedStatus.current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isNew]);

  useUnsavedChangesGuard(formState.isDirty && !saving && canWrite);

  const onSlugBlur = async () => {
    if (!canWrite || !(await form.trigger("slug"))) return;
    const res = await checkPostSlug({ slug: getValues("slug"), excludeId: initial.id });
    if (res.ok && !res.data.available) setError("slug", { type: "server", message: `Already used. Try “${res.data.suggestion}”.` });
  };

  const disabled = !canWrite;
  const status = initial.status;
  const primaryLabel = saving ? "Saving…" : future ? "Schedule" : status === "PUBLISHED" && !isNew ? "Update" : "Publish";

  const actions = (where: "header" | "footer") => (
    <>
      <button
        type="button"
        disabled={disabled || saving}
        onClick={primary}
        className={cn(
          "press inline-flex items-center justify-center gap-2 rounded-lg bg-primary font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50",
          where === "header" ? "h-12 px-4 text-lead" : "h-10 px-3 text-lead",
        )}
      >
        {future && <CalendarClockIcon aria-hidden className="size-4" />}
        {primaryLabel}
      </button>
      <button
        type="button"
        disabled={disabled || saving}
        onClick={() => submit("DRAFT")}
        className={cn(
          "press inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card font-medium text-foreground shadow-sm transition-colors hover:bg-muted disabled:opacity-50",
          where === "header" ? "h-12 px-4 text-lead" : "h-10 px-3 text-lead",
        )}
      >
        <SaveIcon aria-hidden className="size-4" /> {status === "PUBLISHED" && !isNew ? "Unpublish" : "Save draft"}
      </button>
    </>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit(savedStatus.current);
      }}
      aria-busy={saving}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-4 laptop:flex-row laptop:items-center laptop:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-h1 text-foreground">{isNew ? "Add New Post" : "Edit Post"}</h2>
          {live && (
            <a href={`/blog/${initial.slug}`} target="_blank" rel="noreferrer" className="tap-target inline-flex items-center gap-1 text-copy text-primary hover:underline">
              View on blog <ExternalLinkIcon aria-hidden className="size-3.5" />
            </a>
          )}
        </div>
        {canWrite && (
          <div className="hidden items-center gap-3 tablet:flex [&>button]:min-w-35">
            {actions("header")}
            <Link
              href="/admin/blog/new"
              aria-label="New blank post"
              title="New blank post"
              className="tap-target grid size-12 shrink-0 place-items-center rounded-lg border border-border bg-card text-foreground hover:bg-muted"
            >
              <CirclePlusIcon aria-hidden className="size-6 stroke-[1.5]" />
            </Link>
          </div>
        )}
      </div>

      {!canWrite && (
        <p role="status" className="rounded-lg bg-info-soft px-4 py-3 text-copy text-info-strong">
          View only: your role can see blog posts but not change them.
        </p>
      )}

      <fieldset disabled={disabled} className="grid min-w-0 gap-5 laptop:grid-cols-[634fr_485fr] laptop:items-start">
        <FormCard aria-labelledby="post-basic-title" className="order-2 flex flex-col gap-6 laptop:order-1">
          <h3 id="post-basic-title" className="text-h1 text-foreground laptop:px-2.75">
            Basic Details
          </h3>
          <Field id="title" label="Post Title" error={errors.title?.message}>
            <input id="title" {...register("title")} aria-invalid={!!errors.title} aria-describedby="title-error" className={fieldInput} placeholder="e.g. Five ways to use fresh citrus" />
          </Field>
          <Field id="slug" label="URL slug" hint={`/blog/${slug || "…"}${!isNew && status === "PUBLISHED" ? " · changing it keeps the old link working" : ""}`} error={errors.slug?.message}>
            <input
              id="slug"
              {...register("slug", { onChange: () => setSlugTouched(true), onBlur: onSlugBlur, setValueAs: (v: string) => v.trim().toLowerCase() })}
              aria-invalid={!!errors.slug}
              aria-describedby="slug-error"
              className={fieldInput}
              spellCheck={false}
            />
          </Field>
          <Field
            id="excerpt"
            label={<>Excerpt <span className="font-normal text-muted-foreground">(Optional)</span></>}
            hint={`${excerpt.length}/300. Used for search results and sharing; empty uses the opening of the post.`}
            error={errors.excerpt?.message}
          >
            <textarea id="excerpt" {...register("excerpt")} rows={2} maxLength={300} className={cn(fieldInput, "h-auto py-3")} />
          </Field>
          <div className="flex flex-col gap-3">
            <span id="content-label" className="text-lead font-medium text-foreground">
              Content
            </span>
            <Controller
              control={control}
              name="content"
              render={({ field, fieldState }) => (
                <PostEditor
                  id="content"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={!!fieldState.error}
                  describedBy="content-error"
                  disabled={disabled}
                  maxMb={maxMb}
                />
              )}
            />
            <FieldError id="content-error" message={errors.content?.message} />
            <p className="-mt-1.5 text-caption text-muted-foreground">
              The first paragraph is shown as the bold lead. Pick several images from the library to insert a 2-up gallery.
            </p>
          </div>
          <SeoSection register={register} control={control} errors={errors} />
          {canWrite && <div className="flex flex-wrap justify-end gap-3">{actions("footer")}</div>}
        </FormCard>

        <FormCard aria-labelledby="post-publish-title" className="order-1 flex flex-col gap-8 laptop:order-2">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <h3 id="post-publish-title" className="text-h1 text-foreground">
                Publish
              </h3>
              <StatusChip tone={POST_STATUS_CHIP[status].tone} className="h-7.25 px-2.5 text-copy">
                {isNew ? "New" : POST_STATUS_CHIP[status].label}
              </StatusChip>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-copy">
              <dt className="text-muted-foreground">Author</dt>
              <dd className="text-foreground">{author}</dd>
            </dl>
            <Field
              id="publishedAt"
              label="Publish date"
              hint={future ? "In the future: the post will be scheduled and go live then (checked every 5 minutes)." : "Empty publishes now. A past date backdates the post. Your local time."}
              error={errors.publishedAt?.message}
            >
              <Controller
                control={control}
                name="publishedAt"
                render={({ field }) => (
                  <div className="flex gap-2">
                    <input
                      id="publishedAt"
                      type="datetime-local"
                      value={toLocalInput(field.value)}
                      onChange={(e) => field.onChange(fromLocalInput(e.target.value))}
                      onBlur={field.onBlur}
                      aria-invalid={!!errors.publishedAt}
                      aria-describedby="publishedAt-error"
                      suppressHydrationWarning
                      className={cn(fieldInput, "flex-1")}
                    />
                    {field.value && !disabled && (
                      <button
                        type="button"
                        aria-label="Clear publish date"
                        onClick={() => field.onChange(null)}
                        className="tap-target grid size-12 shrink-0 place-items-center rounded-lg border border-border bg-card hover:bg-muted"
                      >
                        <XIcon aria-hidden className="size-4" />
                      </button>
                    )}
                  </div>
                )}
              />
            </Field>
          </div>

          <div className="flex flex-col gap-5">
            <h3 id="cover-label" className="text-h1 text-foreground">
              Cover Image
            </h3>
            <CoverImageField
              id="coverImageId"
              media={cover}
              maxMb={maxMb}
              disabled={disabled}
              invalid={!!errors.coverImageId}
              describedBy="coverImageId-error"
              onChange={(m) => {
                setCover(m);
                setValue("coverImageId", m?.id ?? null, { shouldDirty: true, shouldValidate: formState.isSubmitted });
                if (m && !getValues("coverAlt")) setValue("coverAlt", m.alt, { shouldDirty: true });
              }}
            />
            <FieldError id="coverImageId-error" message={errors.coverImageId?.message} />
            {cover && (
              <Field id="coverAlt" label="Alt text" hint="Describe the photo for screen readers. Empty uses the title." error={errors.coverAlt?.message}>
                <input id="coverAlt" {...register("coverAlt")} maxLength={200} className={fieldInput} />
              </Field>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <h3 className="text-h1 text-foreground">Categories</h3>
            <Field id="categoryId" label="Post Category" error={errors.categoryId?.message}>
              <Controller
                control={control}
                name="categoryId"
                render={({ field, fieldState }) => (
                  <CategoryPicker
                    id="categoryId"
                    value={field.value}
                    onChange={field.onChange}
                    categories={categories}
                    onCategoryAdded={(c) => setCategories((cs) => (cs.some((x) => x.id === c.id) ? cs : [...cs, c]))}
                    canAdd={canWrite}
                    create={createPostCategoryInline}
                    placeholder="Select a category"
                    invalid={!!fieldState.error}
                    describedBy="categoryId-error"
                    disabled={disabled}
                  />
                )}
              />
            </Field>
            <Field id="tags" label="Post Tags" error={errors.tags?.message}>
              <Controller
                control={control}
                name="tags"
                render={({ field }) => (
                  <CreatableSelect id="tags" multiple value={field.value} onChange={field.onChange} options={tags} placeholder="Select tags" noun="tag" disabled={disabled} />
                )}
              />
            </Field>
          </div>
        </FormCard>
      </fieldset>

      {canWrite && (
        <div className="sticky bottom-0 z-20 -mx-4 flex gap-3 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] tablet:hidden [&>button]:h-11 [&>button]:flex-1">
          {actions("footer")}
        </div>
      )}
    </form>
  );
}

function SeoSection({
  register,
  control,
  errors,
}: {
  register: ReturnType<typeof useForm<PostFormValues, unknown, PostFormData>>["register"];
  control: ReturnType<typeof useForm<PostFormValues, unknown, PostFormData>>["control"];
  errors: ReturnType<typeof useForm<PostFormValues, unknown, PostFormData>>["formState"]["errors"];
}) {
  const title = useWatch({ control, name: "seoTitle" }) ?? "";
  const desc = useWatch({ control, name: "seoDescription" }) ?? "";
  return (
    <details className="group rounded-lg border border-border" open={Boolean(errors.seoTitle || errors.seoDescription) || undefined}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-h4 text-foreground">
        Search engine listing (SEO)
        <ChevronDownIcon aria-hidden className="size-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-5 px-4 pb-4">
        <Field id="seoTitle" label="Page title" hint={`${title.length}/70. Empty uses the post title.`} error={errors.seoTitle?.message}>
          <input id="seoTitle" {...register("seoTitle")} maxLength={70} className={fieldInput} />
        </Field>
        <Field id="seoDescription" label="Meta description" hint={`${desc.length}/160. Empty uses the excerpt.`} error={errors.seoDescription?.message}>
          <textarea id="seoDescription" {...register("seoDescription")} rows={3} maxLength={160} className={cn(fieldInput, "h-auto py-3")} />
        </Field>
      </div>
    </details>
  );
}

function scrollToFirstError() {
  requestAnimationFrame(() => {
    const el = document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (el.matches("input, textarea, button, [contenteditable]")) el.focus({ preventScroll: true });
  });
}
