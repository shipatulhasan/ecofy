"use client";

import { useServerInsertedHTML } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";
import { BASE_CURRENCY, CURRENCY_COOKIE, DEFAULT_USD_RATE, formatMoney, isCurrency, LEGACY_CURRENCY_COOKIE, type Currency } from "@/lib/money";

/**
 * The visitor's display currency (BDT / USD) for Client Components. The source of
 * truth is `html[data-currency]`, set before paint from the cookie by
 * CURRENCY_INIT_SCRIPT, so `<Money>` (CSS) and `useCurrency()` always agree.
 */
type CurrencyStore = {
  currency: Currency;
  rate: number;
  /** Plain-string formatter for aria-labels, button labels, toasts. */
  format: (poisha: number) => string;
  setCurrency: (c: Currency) => void;
};

const CurrencyContext = createContext<CurrencyStore | null>(null);

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function readCurrency(): Currency {
  const v = document.documentElement.dataset.currency;
  return isCurrency(v) ? v : BASE_CURRENCY;
}

/** cookie → html[data-currency]. Inlined in <head> by <CurrencyInitScript>, so it runs before first paint. */
const CURRENCY_INIT_SCRIPT = `(function(){try{var c=document.cookie,m=c.match(/(?:^|; )${CURRENCY_COOKIE}=(BDT|USD)/)||c.match(/(?:^|; )${LEGACY_CURRENCY_COOKIE}=(BDT|USD)/);document.documentElement.setAttribute("data-currency",m?m[1]:"${BASE_CURRENCY}")}catch(e){}})()`;

function currencyFromCookie(): Currency {
  // Current name first, then the pre-rename one (lib/cookie-names.ts).
  const m =
    new RegExp(`(?:^|; )${CURRENCY_COOKIE}=(BDT|USD)`).exec(document.cookie) ??
    new RegExp(`(?:^|; )${LEGACY_CURRENCY_COOKIE}=(BDT|USD)`).exec(document.cookie);
  return m && isCurrency(m[1]) ? m[1] : BASE_CURRENCY;
}

/**
 * Sets html[data-currency] from the cookie before first paint (rendered once, in
 * app/layout.tsx).
 *
 * The script goes into the server HTML through useServerInsertedHTML, not as a
 * <script> element in the React tree. When Next.js renders a page on the client
 * instead of hydrating it (404s and other error pages are sent as an empty shell),
 * React would otherwise create that <script> itself, which it refuses to run and
 * warns about. In that case no server script ran, so the effect applies the cookie
 * instead (the root layout renders data-currency="BDT").
 */
export function CurrencyInitScript() {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null; // the callback runs on every flush
    inserted.current = true;
    return <script id="currency-init" dangerouslySetInnerHTML={{ __html: CURRENCY_INIT_SCRIPT }} />;
  });
  useEffect(() => {
    const c = currencyFromCookie();
    if (document.documentElement.dataset.currency === c) return;
    document.documentElement.dataset.currency = c;
    listeners.forEach((l) => l());
  }, []);
  return null;
}

export function CurrencyProvider({ rate, children }: { rate: number; children: ReactNode }) {
  // Server snapshot is the base currency; <Money> renders both, so no text mismatches.
  const currency = useSyncExternalStore(subscribe, readCurrency, () => BASE_CURRENCY);

  const setCurrency = useCallback((c: Currency) => {
    document.documentElement.dataset.currency = c;
    document.cookie = `${CURRENCY_COOKIE}=${c}; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `${LEGACY_CURRENCY_COOKIE}=; path=/; max-age=0; samesite=lax`;
    listeners.forEach((l) => l());
  }, []);

  const value = useMemo<CurrencyStore>(
    () => ({ currency, rate, format: (p) => formatMoney(p, currency, rate), setCurrency }),
    [currency, rate, setCurrency],
  );
  return <CurrencyContext value={value}>{children}</CurrencyContext>;
}

const fallback: CurrencyStore = {
  currency: BASE_CURRENCY,
  rate: DEFAULT_USD_RATE,
  format: (p) => formatMoney(p, BASE_CURRENCY),
  setCurrency: () => {},
};

/** Display currency + formatter. Outside the provider (admin): BDT. */
export function useCurrency(): CurrencyStore {
  return useContext(CurrencyContext) ?? fallback;
}
