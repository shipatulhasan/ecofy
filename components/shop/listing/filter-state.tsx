"use client";

import { createContext, use } from "react";
import { useShopParams } from "./use-shop-params";

/**
 * Where the filter controls (filters.tsx) read and write their state.
 *
 * - No provider (laptop+ sidebar): the URL, live. `useShopParams()` rewrites the
 *   query string with router.replace on every change.
 * - <FilterStateProvider> (mobile filter sheet): a draft held by the sheet. Nothing
 *   reaches the URL until "Show N results".
 *
 * `appearance` lets the controls add the sheet-only bits (right-aligned counts,
 * Min/Max inputs) while staying one set of components.
 */
export type FilterState = {
  params: URLSearchParams;
  update: (mutate: (next: URLSearchParams) => void) => void;
  appearance: "sidebar" | "sheet";
};

const FilterStateContext = createContext<FilterState | null>(null);

export const FilterStateProvider = FilterStateContext.Provider;

export function useFilterState(): FilterState {
  const draft = use(FilterStateContext);
  const live = useShopParams();
  return draft ?? { params: live.params, update: live.update, appearance: "sidebar" };
}
