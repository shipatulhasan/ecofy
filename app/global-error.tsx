"use client";

import { Poppins } from "next/font/google";
import { useEffect } from "react";
import { statusActionClass } from "@/components/shared/status-page";
import { statusCopy } from "@/lib/config/status-pages";
import "./globals.css";

const poppins = Poppins({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "600"] });

const t = statusCopy.error;

/**
 * Root-layout failures: replaces the whole document, so it brings its own
 * <html>/<body>, styles and font. The minimal version of app/(shop)/error.tsx:
 * no store chrome (the layout that provides it is what failed).
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("[root] render error", error);
  }, [error]);

  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col items-center justify-center bg-background px-safe-gutter text-center">
        <title>{t.metaTitle}</title>
        <h1 className="text-title text-foreground">{t.title}</h1>
        <p className="mt-3 max-w-[38.25rem] text-lead text-muted-foreground laptop:mt-5">{t.message}</p>
        <div className="mt-6 flex w-full max-w-[38.25rem] flex-col items-center gap-3 laptop:w-auto laptop:flex-row">
          <button type="button" onClick={() => retry()} className={statusActionClass("primary")}>
            {t.retry}
          </button>
          {/* A full page load: the client router may be what broke. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={statusActionClass("outline")}>
            {t.home}
          </a>
        </div>
      </body>
    </html>
  );
}
