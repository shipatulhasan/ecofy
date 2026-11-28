"use client";

import { BottomSheet } from "@/components/shared/bottom-sheet";

/**
 * Icon button in the blog app header that opens a bottom sheet (search, tags).
 * Content is server-rendered and passed in; following a link inside closes it.
 */
export function BlogHeaderSheet({
  label,
  title,
  icon,
  badge,
  children,
}: {
  label: string;
  title: string;
  icon: React.ReactNode;
  badge?: boolean;
  children: React.ReactNode;
}) {
  return (
    <BottomSheet
      title={title}
      closeOnLink
      appHandle
      closeButton
      trigger={
        <button
          type="button"
          aria-label={label}
          className="press relative grid size-11 shrink-0 place-items-center rounded-full bg-muted-strong text-foreground"
        >
          {icon}
          {badge && <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-primary-strong" />}
        </button>
      }
    >
      <div className="px-safe-gutter pb-6">{children}</div>
    </BottomSheet>
  );
}
