"use client";

import { XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Drawer } from "vaul";
import { authCopy } from "@/lib/config/auth-copy";
import { AuthSurfaceProvider } from "./auth-surface";

type SheetApi = {
  /** Close after a successful sign in / sign up (see useAuthSheetSuccess). */
  finish: (opts: { message: string; redirectTo: string | null }) => void;
};

const SheetContext = createContext<SheetApi | null>(null);

/** vaul's exit transition (TRANSITIONS.DURATION, 0.5s). */
const SHEET_EXIT_MS = 500;

/**
 * Sign In / Create Account / Forgot password as a bottom sheet over the current page
 * (mobile + tablet). Mounted by app/(shop)/@modal/(auth-sheet)/layout.tsx, so ONE
 * drawer stays open while the intercepted routes swap inside it (Register,
 * Forget Password: `replace` links, no flicker). The forms are the full pages'
 * components (AuthSurfaceProvider "sheet").
 *
 * - Close = swipe down, X, overlay tap, Esc or the browser back button. All but
 *   the last end in `router.back()` after vaul's exit animation; the page beneath
 *   is the one the visitor left (kept by the router), scroll included.
 * - Keyboard: vaul's `repositionInputs` follows `visualViewport`, so the focused
 *   field and the button stay above the on-screen keyboard.
 * - Laptop+ keeps the full auth pages (Sign_In.png): a `laptop:hidden` probe is
 *   checked with checkVisibility() (CSS decides, no width detection) and, when
 *   it's hidden, the URL is loaded as a document instead (`location.replace`, so
 *   history doesn't grow).
 *
 * Shares the Quick View sheet's look (`data-slot="route-modal"` in globals.css).
 */
export function AuthSheet({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const left = useRef(false);
  const refreshAfterBack = useRef(false);

  // Next keeps visited routes alive in a hidden <Activity>; reopening the same URL
  // reveals this instance. Effects are torn down while hidden: reset there.
  useEffect(
    () => () => {
      left.current = false;
      refreshAfterBack.current = false;
      setOpen(false);
    },
    [],
  );

  /** After the exit animation: leave the intercepted URL (back to the page beneath). */
  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    if (refreshAfterBack.current) {
      // The new session (header, cart badge, wishlist hearts) for the page beneath.
      window.addEventListener("popstate", () => setTimeout(() => router.refresh(), 0), { once: true });
    }
    router.back();
  }, [router]);

  const finish = useCallback<SheetApi["finish"]>(
    ({ message, redirectTo }) => {
      toast.success(message);
      if (redirectTo) {
        // An explicit ?callbackUrl (checkout → sign in): go there in place of the
        // sheet's history entry; the @modal catch-all clears the sheet.
        left.current = true;
        router.replace(redirectTo);
        router.refresh(); // the page beneath may be that same URL: re-render it signed in
        return;
      }
      refreshAfterBack.current = true;
      setOpen(false);
      // vaul only calls onAnimationEnd for closes it starts itself (swipe, X, Esc,
      // overlay), so wait out its exit animation here.
      setTimeout(leave, SHEET_EXIT_MS);
    },
    [router, leave],
  );

  return (
    <SheetContext value={{ finish }}>
      <Suspense fallback={null}>
        <ProbeGate
          onSheet={() => setOpen(true)}
          onPage={() => {
            left.current = true;
          }}
        />
      </Suspense>
      <Drawer.Root
        open={open}
        onOpenChange={setOpen}
        onAnimationEnd={(isOpen) => {
          if (!isOpen) leave();
        }}
        handleOnly
      >
        <Drawer.Portal>
          <Drawer.Overlay data-slot="route-modal-overlay" className="fixed inset-0 z-50 bg-overlay laptop:hidden" />
          <Drawer.Content
            data-slot="route-modal"
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-xl bg-background text-foreground outline-none laptop:hidden"
          >
            <Drawer.Handle aria-label="Drag down to close" />
            <Drawer.Close
              aria-label="Close"
              className="press absolute top-2 right-2 z-20 grid size-11 place-items-center rounded-full text-foreground"
            >
              <XIcon aria-hidden className="size-6 stroke-[1.5]" />
            </Drawer.Close>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-safe-gutter pt-1 pb-[max(1.5rem,var(--app-bottom-safe))]">
              <AuthSurfaceProvider value="sheet">{children}</AuthSurfaceProvider>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </SheetContext>
  );
}

/**
 * Decides sheet vs full page from CSS: the probe is `laptop:hidden`. Below laptop
 * the sheet opens; from laptop the intercepted URL is loaded as a document
 * (replace, so the soft navigation's history entry is reused).
 */
function ProbeGate({ onSheet, onPage }: { onSheet: () => void; onPage: () => void }) {
  const probe = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const search = useSearchParams().toString();
  useLayoutEffect(() => {
    if (probe.current?.checkVisibility()) return onSheet();
    onPage();
    window.location.replace(search ? `${pathname}?${search}` : pathname);
    // Only on mount: later swaps (sign-in ↔ sign-up) keep the open sheet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span ref={probe} aria-hidden className="pointer-events-none fixed size-0 laptop:hidden" />;
}

/** Title + subtitle of the sheet's current step (also the dialog's accessible name). */
export function AuthSheetHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6 pr-10">
      <Drawer.Title className="text-h2 text-foreground">{title}</Drawer.Title>
      <Drawer.Description className={subtitle ? "mt-1.5 text-copy text-text-subtle" : "sr-only"}>
        {subtitle ?? authCopy.sheetDescription}
      </Drawer.Description>
    </div>
  );
}

/**
 * For the auth forms: what to do after a successful action. In the sheet it closes
 * it (toast, refresh, or the explicit callbackUrl); on the full page it returns
 * null and the action's redirect does the rest.
 */
export function useAuthSheetSuccess() {
  return useContext(SheetContext)?.finish ?? null;
}
