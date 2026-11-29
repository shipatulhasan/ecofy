"use client";

import { ImageIcon, ImageUpIcon, LibraryBigIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { MediaPicker } from "@/components/admin/media/media-picker";
import { useUploader } from "@/components/admin/media/use-uploader";
import type { MediaItem } from "@/lib/admin/media";
import { cn } from "@/lib/utils";

/**
 * Post cover (Blog Card / Single Blog.png 872×600). Same uploader as the product
 * images (presigned PUT → confirmUpload; a new upload stays in tmp/ until the post
 * is saved, then moves into posts/{id}/), or pick one from the media library.
 * Shown at the storefront ratio so the crop is what readers will see.
 */
export function CoverImageField({
  id,
  media,
  onChange,
  maxMb,
  disabled,
  invalid,
  describedBy,
}: {
  id: string;
  media: MediaItem | null;
  onChange: (m: MediaItem | null) => void;
  maxMb: number;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { tasks, addFiles, dismiss, busy } = useUploader({ scope: "tmp", maxMb, onUploaded: onChange });
  const task = tasks.at(-1);
  const btn =
    "press inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-copy font-medium text-foreground shadow-sm transition-colors hover:bg-muted disabled:opacity-50";

  return (
    <div className="flex flex-col gap-3">
      <div
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(
          "relative aspect-[872/600] overflow-hidden rounded-lg border border-dashed border-border bg-muted",
          invalid && "border-destructive",
          media && "border-solid",
        )}
      >
        {media ? (
          <Image
            src={media.url}
            alt={media.alt}
            fill
            sizes="(width >= 64rem) 30vw, 100vw"
            placeholder={media.blurDataURL ? "blur" : "empty"}
            blurDataURL={media.blurDataURL ?? undefined}
            className="object-cover"
          />
        ) : (
          <button
            type="button"
            disabled={disabled || busy}
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!disabled && e.dataTransfer.files.length) addFiles([e.dataTransfer.files[0]!]);
            }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-copy text-muted-foreground hover:text-foreground"
          >
            <ImageIcon aria-hidden className="size-10 stroke-1" />
            Drop a cover image here, or click to upload
            <span className="text-caption">Shown at 872 × 600 on the post, 424 × 324 on cards</span>
          </button>
        )}
        {task && (task.status === "uploading" || task.status === "confirming") && (
          <div role="status" className="absolute inset-x-0 bottom-0 bg-card/90 p-3 text-caption text-foreground">
            {task.status === "confirming" ? "Processing…" : `Uploading ${Math.round(task.progress * 100)}%`}
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-[width]" style={{ width: `${Math.round(task.progress * 100)}%` }} />
            </div>
          </div>
        )}
      </div>
      {task?.status === "error" && (
        <p role="alert" className="text-caption text-destructive">
          {task.error}{" "}
          <button type="button" className="underline" onClick={() => dismiss(task.id)}>
            Dismiss
          </button>
        </p>
      )}
      {!disabled && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} disabled={busy} onClick={() => input.current?.click()}>
            <ImageUpIcon aria-hidden className="size-4" /> {media ? "Replace" : "Upload"}
          </button>
          <MediaPicker
            single
            attached={new Set(media ? [media.id] : [])}
            onPick={(items) => items[0] && onChange(items[0])}
            description="Choose the cover image for this post."
            trigger={
              <button type="button" className={btn} disabled={busy}>
                <LibraryBigIcon aria-hidden className="size-4" /> Library
              </button>
            }
          />
          {media && (
            <button type="button" className={cn(btn, "text-sale hover:text-sale")} onClick={() => onChange(null)}>
              <Trash2Icon aria-hidden className="size-4" /> Remove
            </button>
          )}
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          if (e.target.files?.[0]) addFiles([e.target.files[0]]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
