"use client";

import { useCallback, useSyncExternalStore } from "react";
import { type Locale, type MsgKey, catalogLoaded, loadLocale, translate } from "./messages";

export { LOCALES, MESSAGES, catalogLoaded, formatMessage, loadLocale, translate } from "./messages";
export type { Locale, MsgKey } from "./messages";

/** The `ui` callback, for components that take it as a prop rather than
 *  calling the hook themselves (the sidebar blocks). */
export type UiFn = (key: MsgKey, vars?: Record<string, string | number>) => string;

export const LOCALE_STORAGE_KEY = "chummer-web:locale";
const LOCALE_EVENT = "chummer-web:locale-change";
const DEFAULT_LOCALE: Locale = "ja";

function parseLocale(value: string | null): Locale | undefined {
  if (value === "ja") return "ja";
  if (value === "en") return "en";
}

export function preferredLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  const lang = parseLocale(new URLSearchParams(window.location.search).get("lang"));
  if (lang) return lang;
  try {
    const saved = parseLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    /* SSR / storage disabled */
  }
  return /^ja(?:-|$)/i.test(window.navigator.languages?.[0] || window.navigator.language || "")
    ? "ja"
    : "en";
}

/**
 * Which locales have been asked for, so that reading the snapshot repeatedly
 * — which React does — starts the fetch once and attaches one completion
 * handler. A failed fetch is forgotten, so switching again retries it.
 */
const requested = new Set<Locale>();

function ensureCatalog(locale: Locale): void {
  if (catalogLoaded(locale) || requested.has(locale)) return;
  requested.add(locale);
  void loadLocale(locale).then(
    () => {
      try {
        window.dispatchEvent(new Event(LOCALE_EVENT));
      } catch {
        /* non-browser */
      }
    },
    () => requested.delete(locale),
  );
}

/**
 * Effective UI locale. Safe on the server (returns default).
 *
 * **A locale whose catalog has not arrived is not reported.** Only `ja` is in
 * the first bundle; the rest are fetched (see `loadLocale`). Answering `en`
 * before its catalog is here would render one pass of English keys in Japanese
 * and then swap, so instead this stays on `ja` and the fetch's completion
 * broadcasts a locale change, which re-renders the tree in English once.
 */
export function readLocale(): Locale {
  const stored = preferredLocale();
  if (stored === DEFAULT_LOCALE || catalogLoaded(stored)) return stored;
  ensureCatalog(stored);
  return /^ja(?:-|$)/i.test(window.navigator.languages?.[0] || window.navigator.language || "")
    ? "ja"
    : "en";
}

export function writeLocale(locale: Locale): void {
  // start the fetch on the click rather than on the next snapshot read
  ensureCatalog(locale);
  const url = new URL(window.location.href);
  url.searchParams.set("lang", locale);
  window.history.replaceState(window.history.state, "", url);
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* storage disabled */
  }
  try {
    window.dispatchEvent(new Event(LOCALE_EVENT));
  } catch {
    /* non-browser */
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(LOCALE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(LOCALE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Current UI locale plus a setter that persists and broadcasts the change so
 * every {@link useLocale} consumer in the tree re-renders together. Backed by
 * `useSyncExternalStore`: SSR and the first client render use the default, then
 * React re-renders with the stored value — no hydration mismatch.
 */
export function useLocale(): [Locale, (l: Locale) => void] {
  const locale = useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE);
  const setLocale = useCallback((l: Locale) => writeLocale(l), []);
  return [locale, setLocale];
}

/** `ui(key, vars?)` bound to the current locale, plus the locale + setter. */
export function useUiText(): {
  locale: Locale;
  setLocale: (l: Locale) => void;
  ui: UiFn;
} {
  const [locale, setLocale] = useLocale();
  const ui = useCallback(
    (key: MsgKey, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale],
  );
  return { locale, setLocale, ui };
}
