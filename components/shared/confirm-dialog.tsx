"use client";

import { useState, useSyncExternalStore } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The one confirmation modal (deletes, discards, "are you sure"s). Never use the
 * browser's `window.confirm` / `prompt` / `alert` (`pnpm lint` fails on them).
 *
 * - Controlled: `<ConfirmDialog open onOpenChange title description onConfirm />`.
 *   `onConfirm` may be async: the modal stays open with the busy label and locked
 *   buttons until it settles, then closes unless it returned `false`.
 * - Imperative: `await confirmDialog({ title, … })` → `true` / `false`, rendered by
 *   the single `<ConfirmDialogHost />` in the root layout.
 */
export type ConfirmTone = "destructive" | "default";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  confirmLabel = "Confirm",
  pendingLabel = "Working…",
  cancelLabel = "Cancel",
  tone = "destructive",
  confirmDisabled,
  hideConfirm,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Extra body under the description (a select, a field). */
  children?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  pendingLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  tone?: ConfirmTone;
  confirmDisabled?: boolean;
  /** Only the cancel button (e.g. "Close" when the action is blocked). */
  hideConfirm?: boolean;
  /** Return `false` to keep the modal open (the action failed). */
  onConfirm?: () => unknown;
}) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      const result = await onConfirm?.();
      if (result !== false) onOpenChange(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <AlertDialogContent className="max-w-[calc(100%-2rem)]! gap-5 p-5 tablet:max-w-md!">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle className="text-h3 font-bold text-foreground">{title}</AlertDialogTitle>
          <AlertDialogDescription asChild={typeof description !== "string"} className={cn("text-copy text-muted-foreground", !description && "sr-only")}>
            {typeof description === "string" ? description : <div>{description ?? title}</div>}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter className="-mx-5 -mb-5 flex-col-reverse gap-2 p-4 tablet:flex-row tablet:justify-end">
          <AlertDialogCancel disabled={busy} className="tap-target h-10 px-4 text-copy">
            {cancelLabel}
          </AlertDialogCancel>
          {!hideConfirm && (
            <Button
              type="button"
              variant={tone === "destructive" ? "destructive" : "default"}
              disabled={busy || confirmDisabled}
              aria-busy={busy || undefined}
              onClick={confirm}
              className={cn("tap-target h-10 px-4 text-copy", tone === "default" && "text-white")}
            >
              {busy ? pendingLabel : confirmLabel}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* ---------- Imperative: await confirmDialog({...}) ---------- */

export type ConfirmOptions = {
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  tone?: ConfirmTone;
};

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };

let current: Pending | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Opens the shared modal; resolves `true` on confirm, `false` on cancel / Esc. */
export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  current?.resolve(false);
  return new Promise((resolve) => {
    current = { ...options, resolve };
    emit();
  });
}

function settle(ok: boolean) {
  const p = current;
  current = null;
  emit();
  p?.resolve(ok);
}

/** Mounted once in app/layout.tsx. */
export function ConfirmDialogHost() {
  const pending = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
  // Keep the last options while the close animation plays.
  const [shown, setShown] = useState<Pending | null>(null);
  if (pending && pending !== shown) setShown(pending);

  return (
    <ConfirmDialog
      open={!!pending}
      onOpenChange={(o) => !o && current && settle(false)}
      title={shown?.title ?? ""}
      description={shown?.description}
      confirmLabel={shown?.confirmLabel}
      cancelLabel={shown?.cancelLabel}
      tone={shown?.tone}
      onConfirm={() => {
        settle(true);
        return false; // settle() already closed it
      }}
    />
  );
}
