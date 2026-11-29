"use client";

import { useEffect } from "react";
import { Container } from "@/components/shared/container";
import { PageAppHeader } from "@/components/shop/mobile/page-app-header";
import { StatusLink, StatusPage, statusActionClass } from "@/components/shared/status-page";
import { statusCopy } from "@/lib/config/status-pages";

const t = statusCopy.error;

/**
 * Storefront error boundary (no design: derived from the 404's StatusPage and
 * tokens). Shows a generic message only; the error goes to the console (server
 * errors arrive redacted with a `digest` that matches the server log).
 * "Try again" uses `retry()`, which re-fetches the segment; `reset()` would only
 * re-render the same failed payload.
 */
export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("[shop] render error", error);
  }, [error]);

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
