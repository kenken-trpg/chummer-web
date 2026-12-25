import { beforeEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { fireEvent } from "@testing-library/dom";
import { LOCALE_STORAGE_KEY, preferredLocale, writeLocale, useUiText } from "@/lib/i18n";

function Probe() {
  const { locale, setLocale, ui } = useUiText();
  return (
    <div>
      <span data-testid="v">{ui("tab.check")}</span>
      <span data-testid="l">{locale}</span>
      <button onClick={() => setLocale(locale === "ja" ? "en" : "ja")}>toggle</button>
    </div>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
});

it("defaults to ja, switches locale, and persists the choice", async () => {
  render(<Probe />);
  expect(screen.getByTestId("v").textContent).toBe("チェック");

  fireEvent.click(screen.getByText("toggle"));

  // the choice is stored at once; the words follow the catalog's arrival
  expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
  await waitFor(() => expect(screen.getByTestId("v").textContent).toBe("Check"));
});

it("adopts a previously stored locale on mount", async () => {
  window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
  render(<Probe />);
  await waitFor(() => expect(screen.getByTestId("v").textContent).toBe("Check"));
});

/**
 * Only `ja` is bundled, so a stored `en` cannot be honoured on the first
 * render. What must not happen is reporting `en` while the catalog is still in
 * flight: `ui()` would answer in Japanese for a tree that believes it is
 * English, which is how a half-translated screen happens. It stays `ja` until
 * the words are there, then swaps in one go.
 */
it("does not claim a locale whose catalog has not arrived", async () => {
  // a fresh registry, or an earlier test in this file has already fetched `en`
  vi.resetModules();
  const { LOCALE_STORAGE_KEY: KEY, useUiText: useText } = await import("@/lib/i18n");
  window.localStorage.setItem(KEY, "en");

  function FreshProbe() {
    const { locale, ui } = useText();
    return <span data-testid="p">{`${locale}:${ui("tab.check")}`}</span>;
  }

  render(<FreshProbe />);
  expect(screen.getByTestId("p").textContent).toBe("ja:チェック");
  await waitFor(() => expect(screen.getByTestId("p").textContent).toBe("en:Check"));
});

it.each([
  ["en", "ja", "en"],
  ["ja", "en", "ja"],
  ["", "ja", "ja"],
  ["fr", "ja", "ja"],
  ["en&lang=ja", "ja", "en"],
  ["fr&lang=en", "ja", "ja"],
])("resolves lang=%s with stored %s without saving", (query, saved, expected) => {
  localStorage.setItem(LOCALE_STORAGE_KEY, saved);
  history.replaceState(null, "", "/?lang=" + query);
  expect(preferredLocale()).toBe(expected);
  history.replaceState(null, "", "/");
  expect(preferredLocale()).toBe(saved);
});

it.each([
  ["ja-JP", "ja"],
  ["ja", "ja"],
  ["en-US", "en"],
  ["de-DE", "en"],
])("uses first language %s", (language, expected) => {
  const original = navigator.languages;
  try {
    Object.defineProperty(navigator, "languages", { configurable: true, value: [language, "ja"] });
    expect(preferredLocale()).toBe(expected);
  } finally {
    Object.defineProperty(navigator, "languages", { configurable: true, value: original });
  }
});

it("replaces only lang and keeps working without storage", () => {
  const state = { router: [1, 2] };
  history.replaceState(state, "", "/share?ref=discord&lang=en&lang=ja#c=test");
  const length = history.length;
  const storage = vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new Error("disabled");
  });
  try {
    expect(preferredLocale()).toBe("en");
    writeLocale("ja");
    expect(preferredLocale()).toBe("ja");
    expect(location.search).toBe("?ref=discord&lang=ja");
    expect(location.hash).toBe("#c=test");
    expect(history.state).toEqual(state);
    expect(history.length).toBe(length);
  } finally {
    storage.mockRestore();
  }
});
