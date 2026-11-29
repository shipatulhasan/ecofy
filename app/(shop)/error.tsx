"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/shared/container";
import { PageAppHeader } from "@/components/shop/mobile/page-app-header";
import { StatusLink, StatusPage, statusActionClass } from "@/components/shared/status-page";
import { Skeleton } from "@/components/ui/skeleton";
import { statusCopy } from "@/lib/config/status-pages";

const t = statusCopy.error;

/** One silent retry per window: a second failure inside it shows the error page (no loops). */
const AUTO_RETRY_KEY = "ecofy:error-auto-retry";
const AUTO_RETRY_WINDOW_MS = 15_000;

function claimAutoRetry(): boolean {
  try {
    const last = Number(sessionStorage.getItem(AUTO_RETRY_KEY) ?? 0);
    if (Date.now() - last < AUTO_RETRY_WINDOW_MS) return false;
    sessionStorage.setItem(AUTO_RETRY_KEY, String(Date.now()));
    return true;
  } catch {
    return false; // storage blocked: just show the page
  }
}

/**
 * Storefront error boundary (no design: derived from the 404's StatusPage and
 * tokens). Shows a generic message only; the error goes to the console (server
 * errors arrive redacted with a `digest` that matches the server log).
 *
 * Most failures here are transient (a dropped DB connection, a cold start), and
 * a reload used to fix them, so the boundary first retries once on its own behind
 * a skeleton; the message appears only if that fails too.
 * "Try again" uses `retry()`, which re-fetches the segment; `reset()` would only
 * re-render the same failed payload.
 */
export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  const [recovering, setRecovering] = useState(true);
  // Latest retry without re-running the effect when its identity changes.
  const retryRef = useRef(retry);
  useEffect(() => {
    retryRef.current = retry;
  });

  useEffect(() => {
    console.error("[shop] render error", error);
    if (claimAutoRetry()) {
      retryRef.current();
      // If the retry hangs without settling, don't leave the skeleton up forever.
      const timer = setTimeout(() => setRecovering(false), AUTO_RETRY_WINDOW_MS);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is client-only
    setRecovering(false);
  }, [error]);

  if (recovering) {
    return (
      <Container aria-busy className="flex flex-col gap-4 py-8 laptop:py-20">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-64 w-full" />
      </Container>
    );
  }

  return (
    <>
      <PageAppHeader title="Something went wrong" />
      <Container>
        <title>{t.metaTitle}</title>
        <StatusPage
          className="laptop:py-30"
          title={t.title}
          message={t.message}
          actions={
            <>
              <button type="button" onClick={() => retry()} className={statusActionClass("primary")}>
                {t.retry}
              </button>
              <StatusLink href="/" variant="outline">
                {t.home}
              </StatusLink>
            </>
          }
        />
      </Container>
    </>
  );
}
