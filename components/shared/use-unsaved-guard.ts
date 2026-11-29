"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { confirmDialog } from "@/components/shared/confirm-dialog";

/**
 * Unsaved-changes guard while `dirty`:
 * - in-app links: a capture-phase click listener stops next/link, asks with the
 *   shared ConfirmDialog, and navigates with the router on "Leave";
 * - tab close / reload: `beforeunload`. Browsers only allow their own dialog
 *   there (no page can show a custom one); it never fires for in-app navigation.
 *
 * `scope`:
 * - "page" (default): links to another pathname (Add / Edit Product);
 * - "url": any change of pathname or query too (settings tabs are `?tab=` links).
 */
export function useUnsavedChangesGuard(dirty: boolean, { scope = "page" }: { scope?: "page" | "url" } = {}) {
  const router = useRouter();
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || a.getAttribute("target") === "_blank" || a.hasAttribute("download") || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const url = new URL(a.getAttribute("href")!, location.href);
      if (url.origin !== location.origin) return;
      const same = scope === "url" ? url.pathname + url.search === location.pathname + location.search : url.pathname === location.pathname;
      if (same) return;
      e.preventDefault();
      e.stopPropagation();
      void confirmDialog({
        title: "Leave without saving?",
        description: "You have unsaved changes on this page. They’ll be lost if you leave.",
        confirmLabel: "Leave",
        cancelLabel: "Keep editing",
      }).then((ok) => {
        if (!ok) return;
        window.removeEventListener("beforeunload", beforeUnload);
        router.push(url.pathname + url.search + url.hash);
      });
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty, scope, router]);
}
