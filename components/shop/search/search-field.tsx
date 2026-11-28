"use client";

import { SearchIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

/**
 * Search screen field: a plain GET form to /shop?q= (works without JS). Opened
 * from the mobile header's search row (`/search?focus=1`), it takes focus so the
 * keyboard comes up as if the header field itself had been tapped. The tab bar's
 * Search tab opens it unfocused.
 */
export function SearchField() {
  return (
    <form action="/shop" role="search">
      <Suspense fallback={<Field autoFocus={false} />}>
        <RoutedField />
      </Suspense>
    </form>
  );
}

function RoutedField() {
  return <Field autoFocus={useSearchParams().get("focus") === "1"} />;
}

function Field({ autoFocus }: { autoFocus: boolean }) {
  return (
    <label className="flex h-12 w-full items-center gap-2 rounded-full border border-border bg-card px-4 focus-within:border-primary">
      <span className="sr-only">Search products</span>
      <SearchIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <input
        type="search"
        name="q"
        enterKeyHint="search"
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder="Search fruit, vegetables, snacks…"
        className="min-w-0 flex-1 bg-transparent text-lead text-foreground outline-none placeholder:text-muted-foreground"
      />
    </label>
  );
}
