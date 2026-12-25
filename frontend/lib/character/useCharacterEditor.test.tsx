import { act, renderHook, waitFor } from "@testing-library/react";
import { identityTr, makeCatalog, makeCharacter } from "@/tests/fixtures";
import type { Catalog, Character } from "@/lib/types";
import { loadPendingGear } from "@/lib/character/pending-gear-store";
import { useCharacterEditor } from "@/lib/character/useCharacterEditor";
import { MESSAGES } from "@/lib/i18n/messages";
import { notify } from "@/lib/notices";

const catalog = { translations: { Ork: "オーク" } } as unknown as Catalog;

const api = vi.hoisted(() => ({
  catalog: vi.fn(),
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  remove: vi.fn(),
  patch: vi.fn(),
  compute: vi.fn(),
  import: vi.fn(),
  importChummer: vi.fn(),
  importFvtt: vi.fn(),
  importXlsx: vi.fn(),
  importSheetUrl: vi.fn(),
  exportChummer: vi.fn(),
  exportChummerSettings: vi.fn(),
  checkChummerExport: vi.fn(),
  exportXlsx: vi.fn(),
  checkXlsxExport: vi.fn(),
  exportFvtt: vi.fn(),
  checkFvttExport: vi.fn(),
}));
vi.mock("@/lib/api", () => ({ api }));

beforeEach(() => {
  localStorage.clear();
  Object.values(api).forEach((fn) => fn.mockReset());
  api.catalog.mockResolvedValue(catalog);
  api.list.mockResolvedValue([]);
  api.checkFvttExport.mockResolvedValue([]);
  // the real one returns local.deleteCharacter()'s promise, and deleteCurrent
  // chains .catch() onto it
  api.remove.mockResolvedValue(undefined);
});

describe("useCharacterEditor", () => {
  it("bootstraps: loads the catalog and creates a fresh character when none is stored", async () => {
    const fresh = makeCharacter({ id: "c1", name: "Runner" });
    api.create.mockResolvedValue(fresh);

    const { result } = renderHook(() => useCharacterEditor());

    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));
    expect(api.create).toHaveBeenCalledWith("Runner");
    expect(result.current.catalog).toBe(catalog);
    expect(localStorage.getItem("lastCharacterId")).toBe("c1");
  });

  // The pick lists are built from the catalog, and the catalog used to be the
  // vendored data whatever the character's settings said — so a merged
  // custom-data pack reached the sheet and never the lists.
  it("re-reads the catalog for the character's custom data", async () => {
    const withPack = makeCharacter({
      id: "c1",
      settings: { name: "新東京", books: ["SR5"], customdata: ["pack"], dataset: "h1" },
    });
    api.create.mockResolvedValue(withPack);
    const merged = { translations: {} } as unknown as Catalog;
    api.catalog.mockResolvedValueOnce(catalog).mockResolvedValueOnce(merged);

    const { result } = renderHook(() => useCharacterEditor());

    await waitFor(() => expect(result.current.catalog).toBe(merged));
    expect(api.catalog).toHaveBeenNthCalledWith(1);
    expect(api.catalog).toHaveBeenNthCalledWith(2, { dataset: "h1", customdata: ["pack"] });
  });

  it("does not re-read it for a character with no custom data", async () => {
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));

    const { result } = renderHook(() => useCharacterEditor());

    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));
    expect(api.catalog).toHaveBeenCalledTimes(1);
  });

  // 3 MB is long enough on a phone that blanking every pick list for the
  // length of the request reads worse than lists that are a merge behind.
  it("keeps the catalog it has when the re-read fails, and says so", async () => {
    api.create.mockResolvedValue(
      makeCharacter({
        id: "c1",
        settings: { name: "新東京", books: [], customdata: ["pack"], dataset: "h1" },
      }),
    );
    // no message on it, so the fallback wording is what shows (a fetch that
    // failed with the server's own words keeps those, as everywhere else)
    api.catalog.mockResolvedValueOnce(catalog).mockRejectedValueOnce(new Error());

    const { result } = renderHook(() => useCharacterEditor());

    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.catalog).toBe(catalog);
    expect(result.current.error).toBe(MESSAGES.ja["app.err.catalogReload"]);
  });

  it("reopens the last character when its id is in the roster", async () => {
    localStorage.setItem("lastCharacterId", "saved");
    api.list.mockResolvedValue([{ id: "saved", name: "Saved" }]);
    api.get.mockResolvedValue(makeCharacter({ id: "saved", name: "Saved" }));

    const { result } = renderHook(() => useCharacterEditor());

    await waitFor(() => expect(result.current.ch?.id).toBe("saved"));
    expect(api.get).toHaveBeenCalledWith("saved");
    expect(api.create).not.toHaveBeenCalled();
  });

  it("patch records history and swaps in the server's character", async () => {
    const base = makeCharacter({ id: "c1", name: "Runner" });
    const patched = makeCharacter({ id: "c1", name: "Vex" });
    api.create.mockResolvedValue(base);
    api.patch.mockResolvedValue(patched);

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    await act(async () => {
      await result.current.patch({ name: "Vex" });
    });

    expect(api.patch).toHaveBeenCalledWith("c1", { name: "Vex" });
    expect(result.current.ch?.name).toBe("Vex");
    expect(result.current.history.counts.undo).toBe(1);
  });

  it("sends an edit that arrives mid-flight when it is the same control, one step on", async () => {
    // What holding the arrow key on a number input produces: the whole field
    // rebuilt from the character the component can see, one value further on.
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));
    let finish: (c: Character) => void = () => {};
    api.patch.mockReturnValueOnce(new Promise<Character>((resolve) => (finish = resolve)));

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.patch({ attributes: { BOD: 3, AGI: 2 } });
    });
    // these three land while the first is still on the wire
    act(() => {
      void result.current.patch({ attributes: { BOD: 4, AGI: 2 } });
      void result.current.patch({ attributes: { BOD: 5, AGI: 2 } });
      void result.current.patch({ attributes: { BOD: 6, AGI: 2 } });
    });
    expect(api.patch).toHaveBeenCalledTimes(1);

    const settled = makeCharacter({ id: "c1" });
    api.patch.mockResolvedValue(settled);
    await act(async () => {
      finish(makeCharacter({ id: "c1" }));
      await first;
    });

    // one round trip for the three, carrying the value the person stopped on
    expect(api.patch).toHaveBeenCalledTimes(2);
    expect(api.patch).toHaveBeenLastCalledWith("c1", { attributes: { BOD: 6, AGI: 2 } });
  });

  it("drops a mid-flight edit that is a different one — it would undo the first", async () => {
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));
    let finish: (c: Character) => void = () => {};
    api.patch.mockReturnValueOnce(new Promise<Character>((resolve) => (finish = resolve)));

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.patch({ attributes: { BOD: 4, AGI: 2 } });
    });
    act(() => {
      // a second control: both bodies were built from the same character, so
      // sending this one afterwards would put BOD back to 3
      void result.current.patch({ attributes: { BOD: 3, AGI: 5 } });
    });

    await act(async () => {
      finish(makeCharacter({ id: "c1" }));
      await first;
    });
    expect(api.patch).toHaveBeenCalledTimes(1);
  });

  it("drops a second add to the same list instead of letting it undo the first", async () => {
    // Two rulebooks ticked quickly, each built from the saved ["SR5"]. They
    // differ in one element, but the second has no RF: sending it would untick it.
    const settings = (books: string[]) => ({ settings: { name: "", books } });
    api.create.mockResolvedValue(makeCharacter({ id: "c1", ...settings(["SR5"]) }));
    let finish: (c: Character) => void = () => {};
    api.patch.mockReturnValueOnce(new Promise<Character>((resolve) => (finish = resolve)));

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.patch(settings(["SR5", "RF"]));
    });
    act(() => {
      void result.current.patch(settings(["SR5", "DTR"]));
    });

    await act(async () => {
      finish(makeCharacter({ id: "c1", ...settings(["SR5", "RF"]) }));
      await first;
    });
    expect(api.patch).toHaveBeenCalledTimes(1);
    expect(result.current.ch?.settings?.books).toEqual(["SR5", "RF"]);
  });

  it("lets a career switch wait behind a rename instead of losing it", async () => {
    // the pair that sent us looking: 名前を変えた直後にキャリア移行を押すと、
    // 移行が黙って捨てられ、ボタンも無反応のままだった
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));
    let finish: (c: Character) => void = () => {};
    api.patch.mockReturnValueOnce(new Promise<Character>((resolve) => (finish = resolve)));

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.patch({ name: "Careerist" });
    });
    act(() => {
      void result.current.patch({ career: true });
    });

    api.patch.mockResolvedValue(makeCharacter({ id: "c1" }));
    await act(async () => {
      finish(makeCharacter({ id: "c1" }));
      await first;
    });
    expect(api.patch).toHaveBeenCalledTimes(2);
    expect(api.patch).toHaveBeenLastCalledWith("c1", { career: true });
  });

  it("holds two waiting edits that name different fields", async () => {
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));
    let finish: (c: Character) => void = () => {};
    api.patch.mockReturnValueOnce(new Promise<Character>((resolve) => (finish = resolve)));

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.patch({ name: "Careerist" });
    });
    act(() => {
      void result.current.patch({ career: true });
      void result.current.patch({ notes: "見習い" });
    });

    api.patch.mockResolvedValue(makeCharacter({ id: "c1" }));
    await act(async () => {
      finish(makeCharacter({ id: "c1" }));
      await first;
    });
    // both wait together: the second must not take the first one's place
    expect(api.patch).toHaveBeenLastCalledWith("c1", { career: true, notes: "見習い" });
  });

  it("sends updaters that arrive mid-flight against the character each one before left", async () => {
    // Ticking two rulebooks quickly: as bodies, the second differed from the
    // first in one element, was held as "one step on", and unticked the first.
    const saved = (books: string[]) => makeCharacter({ id: "c1", settings: { name: "", books } });
    api.create.mockResolvedValue(saved(["SR5"]));
    let finish: (c: Character) => void = () => {};
    api.patch.mockReturnValueOnce(new Promise<Character>((resolve) => (finish = resolve)));
    const tick = (code: string) => (c: Character) => ({
      settings: { ...c.settings, books: [...(c.settings?.books || []), code] },
    });

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.patch(tick("RF"));
    });
    act(() => {
      void result.current.patch(tick("DTR"));
      void result.current.patch(tick("HT"));
    });
    expect(api.patch).toHaveBeenCalledTimes(1);
    expect(api.patch).toHaveBeenLastCalledWith("c1", {
      settings: { name: "", books: ["SR5", "RF"] },
    });

    api.patch
      .mockResolvedValueOnce(saved(["SR5", "RF", "DTR"]))
      .mockResolvedValueOnce(saved(["SR5", "RF", "DTR", "HT"]));
    await act(async () => {
      finish(saved(["SR5", "RF"]));
      await first;
    });

    expect(api.patch).toHaveBeenCalledTimes(3);
    expect(api.patch).toHaveBeenNthCalledWith(2, "c1", {
      settings: { name: "", books: ["SR5", "RF", "DTR"] },
    });
    expect(api.patch).toHaveBeenNthCalledWith(3, "c1", {
      settings: { name: "", books: ["SR5", "RF", "DTR", "HT"] },
    });
  });

  it("drops what was waiting when the edit in front of it fails", async () => {
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));
    let fail: (e: Error) => void = () => {};
    api.patch.mockReturnValueOnce(new Promise<Character>((_, reject) => (fail = reject)));

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.patch({ attributes: { BOD: 3 } });
    });
    act(() => {
      void result.current.patch({ attributes: { BOD: 4 } });
    });

    await act(async () => {
      fail(new Error("nope"));
      await first;
    });
    expect(api.patch).toHaveBeenCalledTimes(1);
    expect(result.current.error).toBeTruthy();
  });

  it("asks before leaving the page only while an edit is still being saved", async () => {
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));
    let finish: (c: Character) => void = () => {};
    api.patch.mockReturnValue(new Promise<Character>((resolve) => (finish = resolve)));

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));
    const leave = () => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };

    expect(leave()).toBe(false);
    let pending: Promise<void> = Promise.resolve();
    act(() => {
      pending = result.current.patch({ name: "Vex" });
    });
    expect(leave()).toBe(true);

    await act(async () => {
      finish(makeCharacter({ id: "c1", name: "Vex" }));
      await pending;
    });
    expect(leave()).toBe(false);
  });

  it("undo recomputes the previous snapshot via api.compute", async () => {
    const base = makeCharacter({ id: "c1", name: "Runner" });
    const patched = makeCharacter({ id: "c1", name: "Vex" });
    api.create.mockResolvedValue(base);
    api.patch.mockResolvedValue(patched);
    api.compute.mockImplementation(async (snap: Character) => snap);

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    await act(async () => {
      await result.current.patch({ name: "Vex" });
    });
    await act(async () => {
      await result.current.undo();
    });

    const snap = api.compute.mock.calls.at(-1)?.[0] as Character;
    expect(snap.id).toBe("c1");
    expect(snap.name).toBe("Runner");
    expect(result.current.ch?.name).toBe("Runner");
    expect(result.current.history.counts.undo).toBe(0);
    expect(result.current.history.counts.redo).toBe(1);
  });

  it("copyShareLink reports a dropped portrait as a notice, not an error", async () => {
    const base = makeCharacter({ id: "c1", portrait: "data:image/png;base64,AAAA" });
    api.create.mockResolvedValue(base);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    await act(async () => {
      await result.current.copyShareLink();
    });

    expect(writeText.mock.calls[0][0]).toContain("/share?lang=ja#c=");
    expect(result.current.notice).toBe(MESSAGES.ja["share.portrait"]);
    expect(result.current.error).toBeNull();
  });

  it("reports a failed newCharacter instead of rejecting unhandled", async () => {
    api.create.mockResolvedValueOnce(makeCharacter({ id: "c1" }));
    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    api.create.mockRejectedValueOnce(new Error("バックエンドに接続できません"));
    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.newCharacter();
    });

    expect(ok).toBe(false);
    expect(result.current.error).toBe("バックエンドに接続できません");
    expect(result.current.ch?.id).toBe("c1"); // still on the old one
  });

  it("surfaces a notice published by the api / storage layers", async () => {
    api.create.mockResolvedValue(makeCharacter({ id: "c1" }));
    const { result } = renderHook(() => useCharacterEditor());
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    act(() => notify("compute.offline"));

    expect(result.current.notice).toBe(MESSAGES.ja["compute.offline"]);
    expect(result.current.error).toBeNull();
  });

  it("onCharacterOpened fires after opening another character", async () => {
    const base = makeCharacter({ id: "c1" });
    api.create.mockResolvedValue(base);
    api.get.mockResolvedValue(makeCharacter({ id: "c2" }));
    const onCharacterOpened = vi.fn();

    const { result } = renderHook(() => useCharacterEditor({ onCharacterOpened }));
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));

    await act(async () => {
      await result.current.openCharacter("c2");
    });

    expect(result.current.ch?.id).toBe("c2");
    expect(onCharacterOpened).toHaveBeenCalledTimes(1);
  });
});

/**
 * `onImport` is where a file written by another program enters the app. Every
 * layer under it is mocked in this suite, so what is left to pin is the part
 * the editor decides itself: which reader to use, and what the user is told
 * when the file is partly or wholly unusable.
 */
const file = (name: string, body = "{}") =>
  Object.assign(new File([body], name, { type: "application/json" }), {
    arrayBuffer: async () => new TextEncoder().encode(body).buffer,
    text: async () => body,
  }) as File;

/** Boot the editor with one character already open. */
async function editorWith(id = "c1") {
  api.create.mockResolvedValue(makeCharacter({ id }));
  const view = renderHook(() => useCharacterEditor());
  await waitFor(() => expect(view.result.current.ch?.id).toBe(id));
  return view;
}

describe("useCharacterEditor.onImport", () => {
  it.each([["run.chum5"], ["run.CHUM5"], ["run.chum5lz"]])(
    "sends %s to the Chummer reader, not the JSON one",
    async (name) => {
      const { result } = await editorWith();
      api.importChummer.mockResolvedValue({
        character: makeCharacter({ id: "imported" }),
        warnings: [],
      });

      await act(async () => {
        await result.current.onImport(file(name));
      });

      expect(api.importChummer).toHaveBeenCalledTimes(1);
      expect(api.import).not.toHaveBeenCalled();
      expect(result.current.ch?.id).toBe("imported");
    },
  );

  it("parses anything else as this app's own JSON", async () => {
    const { result } = await editorWith();
    api.import.mockResolvedValue(makeCharacter({ id: "imported" }));

    await act(async () => {
      await result.current.onImport(file("run.json", '{"name":"Vex"}'));
    });

    expect(api.import).toHaveBeenCalledWith({ name: "Vex" });
    expect(api.importChummer).not.toHaveBeenCalled();
    expect(result.current.ch?.id).toBe("imported");
  });

  it("sends a Foundry VTT actor to the FVTT reader", async () => {
    const { result } = await editorWith();
    api.importFvtt.mockResolvedValue({ character: makeCharacter({ id: "fvtt" }), warnings: [] });
    const actor = { name: "Kagero", type: "character", system: {}, items: [] };

    await act(async () => {
      await result.current.onImport(file("fvtt-Actor-Kagero.json", JSON.stringify(actor)));
    });

    expect(api.importFvtt).toHaveBeenCalledWith(actor);
    expect(api.import).not.toHaveBeenCalled();
    expect(result.current.ch?.id).toBe("fvtt");
  });

  it.each([["run.xlsx"], ["RUN.XLSX"]])(
    "sends %s to the キャラシテンプレート reader",
    async (name) => {
      const { result } = await editorWith();
      api.importXlsx.mockResolvedValue({
        character: makeCharacter({ id: "xlsx" }),
        warnings: [],
        pending_gear: [],
      });

      await act(async () => {
        await result.current.onImport(file(name));
      });

      expect(api.importXlsx).toHaveBeenCalledTimes(1);
      expect(api.import).not.toHaveBeenCalled();
      expect(result.current.ch?.id).toBe("xlsx");
      expect(result.current.pendingGear).toBeNull();
    },
  );

  it("reads a Google Sheets URL through the same import as a file", async () => {
    const { result } = await editorWith();
    api.importSheetUrl.mockResolvedValue({
      character: makeCharacter({ id: "sheet" }),
      warnings: [],
      pending_gear: [{ name: "謎の装備", rating: 0, qty: 1, note: "", suggestions: [] }],
    });

    await act(async () => {
      await result.current.importSheetUrl("https://docs.google.com/spreadsheets/d/abc/edit");
    });

    expect(api.importSheetUrl).toHaveBeenCalledWith(
      "https://docs.google.com/spreadsheets/d/abc/edit",
    );
    expect(result.current.ch?.id).toBe("sheet");
    // the same holding of unsettled 装備 rows a file import does
    expect(result.current.pendingGear).toHaveLength(1);
  });

  it("reports a sheet it could not read and lets the caller know", async () => {
    // Rethrown as well as shown: the form keeps the URL so it can be corrected,
    // which it can only know to do if the call it awaited failed.
    const { result } = await editorWith();
    api.importSheetUrl.mockRejectedValue(new Error("not shared"));

    await act(async () => {
      await expect(result.current.importSheetUrl("https://docs.google.com/x")).rejects.toThrow();
    });

    expect(result.current.error).toBeTruthy();
  });

  /**
   * The 装備 sheet is one free-text column, so a good part of it cannot be
   * matched. Those rows are held for the player to settle rather than dropped.
   */
  it("holds the equipment rows an .xlsx could not match", async () => {
    const { result } = await editorWith();
    const pending = [
      { name: "FN-HAL", rating: 0, qty: 1, note: "", suggestions: [] },
      { name: "現代-シンヒュン", rating: 0, qty: 1, note: "車", suggestions: [] },
    ];
    api.importXlsx.mockResolvedValue({
      character: makeCharacter({ id: "xlsx" }),
      warnings: [],
      pending_gear: pending,
    });

    await act(async () => {
      await result.current.onImport(file("run.xlsx"));
    });

    expect(result.current.pendingGear).toEqual(pending);

    // settling one leaves the rest
    act(() => result.current.resolvePendingGear("FN-HAL"));
    expect(result.current.pendingGear?.map((row) => row.name)).toEqual(["現代-シンヒュン"]);

    act(() => result.current.dismissPendingGear());
    expect(result.current.pendingGear).toBeNull();
  });

  it("shows each character's own held rows, and none for one that has none", async () => {
    const { result } = await editorWith();
    const held = [{ name: "FN-HAL", rating: 0, qty: 1, note: "", suggestions: [] }];
    api.importXlsx.mockResolvedValue({
      character: makeCharacter({ id: "xlsx" }),
      warnings: [],
      pending_gear: held,
    });
    await act(async () => {
      await result.current.onImport(file("run.xlsx"));
    });
    expect(result.current.pendingGear).toEqual(held);

    // a character nobody imported a template for has nothing waiting
    api.get.mockResolvedValue(makeCharacter({ id: "other" }));
    await act(async () => {
      await result.current.openCharacter("other");
    });
    expect(result.current.pendingGear).toBeNull();

    // ...and coming back picks them up again, which is the point of keeping them
    api.get.mockResolvedValue(makeCharacter({ id: "xlsx" }));
    await act(async () => {
      await result.current.openCharacter("xlsx");
    });
    expect(result.current.pendingGear).toEqual(held);
  });

  /** A reload in the middle of settling twenty rows must not lose nineteen. */
  it("keeps held rows across a reload, minus the ones already settled", async () => {
    const { result } = await editorWith();
    api.importXlsx.mockResolvedValue({
      character: makeCharacter({ id: "xlsx" }),
      warnings: [],
      pending_gear: [
        { name: "FN-HAL", rating: 0, qty: 1, note: "", suggestions: [] },
        { name: "錠前キット", rating: 0, qty: 1, note: "", suggestions: [] },
      ],
    });
    await act(async () => {
      await result.current.onImport(file("run.xlsx"));
    });
    act(() => result.current.resolvePendingGear("FN-HAL"));

    expect(loadPendingGear("xlsx").map((row) => row.name)).toEqual(["錠前キット"]);
  });

  it("forgets held rows once they are dismissed", async () => {
    const { result } = await editorWith();
    api.importXlsx.mockResolvedValue({
      character: makeCharacter({ id: "xlsx" }),
      warnings: [],
      pending_gear: [{ name: "FN-HAL", rating: 0, qty: 1, note: "", suggestions: [] }],
    });
    await act(async () => {
      await result.current.onImport(file("run.xlsx"));
    });
    act(() => result.current.dismissPendingGear());
    expect(loadPendingGear("xlsx")).toEqual([]);
  });

  it("still opens the character when an .xlsx had unreadable rows", async () => {
    const { result } = await editorWith();
    api.importXlsx.mockResolvedValue({
      character: makeCharacter({ id: "xlsx" }),
      warnings: [{ key: "engine.import.xlsxGearPending", params: { count: 2 } }],
      pending_gear: [],
    });

    await act(async () => {
      await result.current.onImport(file("run.xlsx"));
    });

    expect(result.current.ch?.id).toBe("xlsx");
    expect(result.current.error).toBeNull(); // nothing failed
    expect(result.current.importReport).toHaveLength(1);
  });

  it("opens the character even when the file had unsupported content", async () => {
    // what the file lost goes in its own report, not in the red error box: the
    // import did not fail, and the character must be open and usable
    const { result } = await editorWith();
    api.importChummer.mockResolvedValue({
      character: makeCharacter({ id: "imported" }),
      warnings: [
        {
          key: "engine.import.skippedUnknown",
          params: { kind: { ui: "engine.kind.quality" }, name: "Foo" },
        },
        {
          key: "engine.import.skippedUnknown",
          params: { kind: { ui: "engine.kind.gear" }, name: "Bar" },
        },
      ],
    });

    await act(async () => {
      await result.current.onImport(file("run.chum5"));
    });

    expect(result.current.ch?.id).toBe("imported");
    expect(result.current.error).toBeNull();
    expect(result.current.importReport).toHaveLength(2);
    result.current.dismissImportReport();
  });

  it("drops the last file's report when another file is opened", async () => {
    const { result } = await editorWith();
    api.importChummer.mockResolvedValue({
      character: makeCharacter({ id: "a" }),
      warnings: [{ key: "engine.import.skippedUnknown", params: { name: "Foo" } }],
    });
    await act(async () => {
      await result.current.onImport(file("a.chum5"));
    });
    expect(result.current.importReport).toHaveLength(1);

    api.importChummer.mockResolvedValue({ character: makeCharacter({ id: "b" }), warnings: [] });
    await act(async () => {
      await result.current.onImport(file("b.chum5"));
    });
    expect(result.current.importReport).toBeNull();
  });

  it("closing the report leaves the character alone", async () => {
    const { result } = await editorWith();
    api.importChummer.mockResolvedValue({
      character: makeCharacter({ id: "kept" }),
      warnings: [{ key: "engine.import.skippedUnknown", params: { name: "Foo" } }],
    });
    await act(async () => {
      await result.current.onImport(file("run.chum5"));
    });

    act(() => {
      result.current.dismissImportReport();
    });
    expect(result.current.importReport).toBeNull();
    expect(result.current.ch?.id).toBe("kept");
  });

  it("hands the whole list over rather than cutting it short", async () => {
    // How many to show is the panel's business (see ReviewPanel), and the count
    // it prints has to be the true total — so nothing is dropped here.
    const { result } = await editorWith();
    const warnings = Array.from({ length: 40 }, (_, i) => ({
      key: "engine.import.skippedUnknown",
      params: { kind: { ui: "engine.kind.gear" }, name: `w${i}` },
    }));
    api.importChummer.mockResolvedValue({ character: makeCharacter({ id: "i" }), warnings });

    await act(async () => {
      await result.current.onImport(file("run.chum5"));
    });

    expect(result.current.importReport).toHaveLength(40);
  });

  it("says nothing extra when the file imported cleanly", async () => {
    const { result } = await editorWith();
    api.importChummer.mockResolvedValue({ character: makeCharacter({ id: "i" }), warnings: [] });

    await act(async () => {
      await result.current.onImport(file("run.chum5"));
    });

    expect(result.current.error).toBeNull();
    expect(result.current.importReport).toBeNull();
  });

  it("turns malformed JSON into a message instead of an unhandled rejection", async () => {
    const { result } = await editorWith();

    await act(async () => {
      await result.current.onImport(file("run.json", "{ not json"));
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.ch?.id).toBe("c1"); // the open character is untouched
    expect(api.import).not.toHaveBeenCalled();
  });

  it("clears a previous error before trying again", async () => {
    const { result } = await editorWith();
    await act(async () => {
      await result.current.onImport(file("bad.json", "{ not json"));
    });
    expect(result.current.error).toBeTruthy();

    api.import.mockResolvedValue(makeCharacter({ id: "ok" }));
    await act(async () => {
      await result.current.onImport(file("good.json", "{}"));
    });

    expect(result.current.error).toBeNull();
  });
});

describe("useCharacterEditor roster actions", () => {
  it("deleteCurrent opens the next character in the roster", async () => {
    const { result } = await editorWith();
    api.list.mockResolvedValue([
      { id: "c1", name: "One" },
      { id: "c2", name: "Two" },
    ]);
    await act(async () => await result.current.refreshRoster());
    api.get.mockResolvedValue(makeCharacter({ id: "c2" }));
    vi.spyOn(window, "confirm").mockReturnValue(true);

    await act(async () => await result.current.deleteCurrent());

    expect(api.remove).toHaveBeenCalledWith("c1");
    expect(result.current.ch?.id).toBe("c2");
  });

  it("deleting the last character mints a replacement rather than leaving none open", async () => {
    const { result } = await editorWith();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    api.create.mockResolvedValue(makeCharacter({ id: "replacement" }));

    await act(async () => await result.current.deleteCurrent());

    expect(result.current.ch?.id).toBe("replacement");
  });

  it("a declined confirm deletes nothing", async () => {
    const { result } = await editorWith();
    vi.spyOn(window, "confirm").mockReturnValue(false);

    await act(async () => await result.current.deleteCurrent());

    expect(api.remove).not.toHaveBeenCalled();
    expect(result.current.ch?.id).toBe("c1");
  });

  it("duplicateCurrent strips the id and derived, and takes the prompted name", async () => {
    const { result } = await editorWith();
    vi.spyOn(window, "prompt").mockReturnValue("Vex (copy)");
    api.import.mockResolvedValue(makeCharacter({ id: "dup" }));

    await act(async () => await result.current.duplicateCurrent());

    const sent = api.import.mock.calls[0][0] as Record<string, unknown>;
    expect(sent).not.toHaveProperty("id"); // a copy sharing an id would overwrite the original
    expect(sent).not.toHaveProperty("derived");
    expect(sent.name).toBe("Vex (copy)");
  });

  it("a cancelled duplicate prompt does nothing at all", async () => {
    const { result } = await editorWith();
    vi.spyOn(window, "prompt").mockReturnValue(null);

    await act(async () => await result.current.duplicateCurrent());

    expect(api.import).not.toHaveBeenCalled();
  });

  it("openCharacter ignores the id already open", async () => {
    const { result } = await editorWith();

    await act(async () => await result.current.openCharacter("c1"));

    expect(api.get).not.toHaveBeenCalled();
  });
});

describe("useCharacterEditor.copyText", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("falls back to execCommand when the clipboard API is denied", async () => {
    const { result } = await editorWith();
    vi.stubGlobal("navigator", {
      ...navigator,
      clipboard: { writeText: () => Promise.reject(new Error("denied")) },
    });
    const exec = vi.fn().mockReturnValue(true);
    (document as unknown as { execCommand: unknown }).execCommand = exec;

    await act(async () => await result.current.copyText("text sheet", "text"));

    expect(exec).toHaveBeenCalledWith("copy");
    expect(result.current.copied).toBe("text"); // the button still confirms
    expect(document.querySelector("textarea")).toBeNull(); // and cleans up after itself
  });

  it("restarts the flash on a second copy and cancels it on unmount", async () => {
    const { result, unmount } = await editorWith();
    vi.stubGlobal("navigator", {
      ...navigator,
      clipboard: { writeText: () => Promise.resolve() },
    });
    vi.useFakeTimers();
    try {
      await act(async () => await result.current.copyText("a", "text"));
      act(() => vi.advanceTimersByTime(1500));
      await act(async () => await result.current.copyText("b", "share"));
      act(() => vi.advanceTimersByTime(1500));
      // the first copy's timer would have cleared it by now
      expect(result.current.copied).toBe("share");
      act(() => vi.advanceTimersByTime(500));
      expect(result.current.copied).toBeNull();

      await act(async () => await result.current.copyText("c", "text"));
      unmount();
      // a timer left behind fires setState after teardown — in CI, after the
      // DOM is gone: "ReferenceError: window is not defined"
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

/**
 * The rest of the hook: undo/redo, the two file exports, and the portrait
 * reader.
 *
 * Undo is the part with teeth. `busy.current` is a plain ref, not state, and
 * it is the only thing standing between a double-click and two overlapping
 * round trips — the second of which would restore a snapshot the first had
 * already stepped past. Nothing on screen shows the guard working, so the
 * only way it can be wrong is silently, by losing an edit.
 */

/** A promise plus the handle to settle it, for holding the hook mid-flight. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

async function booted(character = makeCharacter({ id: "c1", name: "Runner" })) {
  api.create.mockResolvedValue(character);
  const hook = renderHook(() => useCharacterEditor());
  await waitFor(() => expect(hook.result.current.ch?.id).toBe(character.id));
  return hook;
}

describe("useCharacterEditor undo/redo", () => {
  it("redo puts back what undo took away", async () => {
    const base = makeCharacter({ id: "c1", name: "Runner" });
    const patched = makeCharacter({ id: "c1", name: "Vex" });
    api.patch.mockResolvedValue(patched);
    api.compute.mockImplementation(async (snap: Character) => snap);
    const { result } = await booted(base);

    await act(async () => {
      await result.current.patch({ name: "Vex" });
    });
    await act(async () => {
      await result.current.undo();
    });
    expect(result.current.ch?.name).toBe("Runner");
    expect(result.current.history.counts.redo).toBe(1);

    await act(async () => {
      await result.current.redo();
    });
    expect(result.current.ch?.name).toBe("Vex");
    expect(result.current.history.counts.undo).toBe(1);
    expect(result.current.history.counts.redo).toBe(0);
  });

  it("does nothing when there is nothing to undo or redo", async () => {
    const { result } = await booted();

    await act(async () => {
      await result.current.undo();
      await result.current.redo();
    });

    expect(api.compute).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });

  it("a second undo while the first is still in flight is ignored", async () => {
    // both would pop the stack, and the second would restore a snapshot the
    // first had already stepped past — an edit lost to a double-click
    const base = makeCharacter({ id: "c1", name: "Runner" });
    api.patch.mockResolvedValue(makeCharacter({ id: "c1", name: "Vex" }));
    const gate = deferred<Character>();
    api.compute.mockReturnValue(gate.promise);
    const { result } = await booted(base);

    await act(async () => {
      await result.current.patch({ name: "A" });
      await result.current.patch({ name: "B" });
    });
    expect(result.current.history.counts.undo).toBe(2);

    await act(async () => {
      const first = result.current.undo();
      const second = result.current.undo();
      gate.resolve(base);
      await Promise.all([first, second]);
    });

    expect(api.compute).toHaveBeenCalledTimes(1);
    expect(result.current.history.counts.undo).toBe(1);
  });

  it("a patch fired while one is in flight waits its turn, one round trip later", async () => {
    // Two edits to one field: the second is the first one step on, so sending
    // it once the first has landed leaves exactly what was asked for. They
    // still go one at a time -- `api.patch` applies to the stored character.
    const gate = deferred<Character>();
    api.patch.mockReturnValueOnce(gate.promise);
    const { result } = await booted();

    await act(async () => {
      const first = result.current.patch({ name: "A" });
      const second = result.current.patch({ name: "B" });
      expect(api.patch).toHaveBeenCalledTimes(1);
      api.patch.mockResolvedValue(makeCharacter({ id: "c1", name: "B" }));
      gate.resolve(makeCharacter({ id: "c1", name: "A" }));
      await Promise.all([first, second]);
    });

    expect(api.patch).toHaveBeenCalledTimes(2);
    expect(api.patch).toHaveBeenLastCalledWith("c1", { name: "B" });
  });

  it("waits for an in-flight patch to commit before switching characters", async () => {
    const gate = deferred<Character>();
    api.patch.mockReturnValue(gate.promise);
    api.get.mockResolvedValue(makeCharacter({ id: "c2", name: "Other" }));
    const { result } = await booted();

    let patching!: Promise<void>;
    let opening!: Promise<void>;
    await act(async () => {
      patching = result.current.patch({ name: "Saved first" });
      opening = result.current.openCharacter("c2");
      await Promise.resolve();
      expect(api.get).not.toHaveBeenCalledWith("c2");
      gate.resolve(makeCharacter({ id: "c1", name: "Saved first" }));
      await Promise.all([patching, opening]);
    });

    expect(result.current.ch?.id).toBe("c2");
    expect(api.get).toHaveBeenCalledWith("c2");
  });

  it("restoreSnapshot refuses to run while a patch is in flight", async () => {
    // undo and redo guard too, so this one is belt and braces -- but the hook
    // exposes restoreSnapshot, and a caller reaching it directly mid-patch
    // would overwrite the reply that is still on its way back
    const gate = deferred<Character>();
    api.patch.mockReturnValue(gate.promise);
    const base = makeCharacter({ id: "c1", name: "Runner" });
    const { result } = await booted(base);

    await act(async () => {
      const patching = result.current.patch({ name: "A" });
      await result.current.restoreSnapshot(base);
      gate.resolve(makeCharacter({ id: "c1", name: "A" }));
      await patching;
    });

    expect(api.compute).not.toHaveBeenCalled();
  });

  it("a failed undo says so and leaves the character where it was", async () => {
    const base = makeCharacter({ id: "c1", name: "Runner" });
    api.patch.mockResolvedValue(makeCharacter({ id: "c1", name: "Vex" }));
    // a message-less error: errorMessage() shows a thrown message verbatim
    // when there is one, so the fallback key is only reachable without it
    api.compute.mockRejectedValue(new Error(""));
    const { result } = await booted(base);

    await act(async () => {
      await result.current.patch({ name: "Vex" });
    });
    await act(async () => {
      await result.current.undo();
    });

    expect(result.current.error).toBe(MESSAGES.ja["app.err.undo"]);
    expect(result.current.ch?.name).toBe("Vex");
  });
});

/** The names in a zip's central directory, in order — enough to see what a
 *  download actually carries without pulling in a reader. */
function entryNames(bytes: Uint8Array): string[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const end = bytes.length - 22;
  const count = view.getUint16(end + 10, true);
  const names: string[] = [];
  let at = view.getUint32(end + 16, true);
  for (let i = 0; i < count; i++) {
    const len = view.getUint16(at + 28, true);
    names.push(new TextDecoder().decode(bytes.slice(at + 46, at + 46 + len)));
    at += 46 + len;
  }
  return names;
}

describe("useCharacterEditor file exports", () => {
  let clicks: { href: string; download: string }[];
  let blobs: Blob[];

  beforeEach(() => {
    clicks = [];
    blobs = [];
    // jsdom implements neither, and an <a download> click is a no-op there
    Object.assign(URL, {
      createObjectURL: vi.fn((blob: Blob) => {
        blobs.push(blob);
        return `blob:${blobs.length}`;
      }),
      revokeObjectURL: vi.fn(),
    });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicks.push({ href: this.href, download: this.download });
    });
  });

  it("download() writes the character as JSON without asking the server", async () => {
    const { result } = await booted(makeCharacter({ id: "c1", name: "Vex" }));

    act(() => {
      result.current.download();
    });

    // the stamp is the clock's; `export-filename.test.ts` pins its shape
    expect(clicks[0].download).toMatch(/^Vex_\d{8}-\d{6}\.json$/);
    expect(JSON.parse(await blobs[0].text()).name).toBe("Vex");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(clicks[0].href);
  });

  it("download() names an unnamed character something rather than nothing", async () => {
    const { result } = await booted(makeCharacter({ id: "c1", name: "" }));

    act(() => {
      result.current.download();
    });

    expect(clicks[0].download).toMatch(/^character_\d{8}-\d{6}\.json$/);
  });

  it("downloadChum5() saves the blob the server produced", async () => {
    api.exportChummer.mockResolvedValue(new Blob(["<character/>"]));
    api.checkChummerExport.mockResolvedValue([]);
    const { result } = await booted(makeCharacter({ id: "c1", name: "Vex" }));

    await act(async () => {
      await result.current.downloadChum5();
    });

    expect(api.exportChummer).toHaveBeenCalledWith(result.current.ch);
    expect(clicks[0].download).toMatch(/^Vex_\d{8}-\d{6}\.chum5$/);
    expect(result.current.error).toBeNull();
  });

  it("downloadChum5() does not stop for the books Chummer's settings drop alone", async () => {
    api.exportChummer.mockResolvedValue(new Blob(["<character/>"]));
    const books = { key: "engine.export.chum5Books", params: { lost: "RG", books: "SR5" } };
    api.checkChummerExport.mockResolvedValue([books]);
    const { result } = await booted(makeCharacter({ id: "c1", name: "Vex" }));
    await act(async () => {
      await result.current.downloadChum5();
    });
    expect(result.current.exportReview).toBeNull();
    expect(clicks[0].download).toMatch(/^Vex_\d{8}-\d{6}\.chum5$/);

    // with a rule that moves, the review comes up and says the books too
    const cap = { key: "engine.export.chum5QualityCap", params: { before: 35, after: 25 } };
    api.checkChummerExport.mockResolvedValue([cap, books]);
    await act(async () => {
      await result.current.downloadChum5();
    });
    expect(result.current.exportReview).toEqual([cap, books]);
  });

  it("LifeModule export reviews setup requirements and saves the bundle as ZIP", async () => {
    api.exportChummer.mockResolvedValue(new Blob(["zip"], { type: "application/zip" }));
    api.checkChummerExport.mockResolvedValue([{ key: "engine.export.chum5LifeModuleSetup" }]);
    const { result } = await booted(
      makeCharacter({ id: "c1", name: "Lifer", build_method: "LifeModule" }),
    );
    await act(async () => {
      await result.current.downloadChum5();
    });
    expect(result.current.exportReview).toEqual([{ key: "engine.export.chum5LifeModuleSetup" }]);
    expect(api.exportChummer).not.toHaveBeenCalled();
    await act(async () => {
      await result.current.confirmExport();
    });
    expect(clicks[0].download).toMatch(/^Lifer_\d{8}-\d{6}\.zip$/);
    expect(result.current.error).toBeNull();
  });

  it("downloadChum5WithSettings() saves the settings file under its own name and the save pointed at it", async () => {
    api.exportChummerSettings.mockResolvedValue({
      blob: new Blob(["<settings/>"]),
      filename: "chummer-web-日本語環境-0123456789abcdef.xml",
    });
    api.exportChummer.mockResolvedValue(new Blob(["<character/>"]));
    const { result } = await booted(makeCharacter({ id: "c1", name: "Vex" }));
    await act(async () => {
      await result.current.downloadChum5WithSettings();
    });
    expect(api.exportChummer).toHaveBeenCalledWith(result.current.ch, { settingsFile: true });
    // the file name is the key the save looks the settings up by: kept exactly
    expect(clicks[0].download).toBe("chummer-web-日本語環境-0123456789abcdef.xml");
    expect(clicks[1].download).toMatch(/^Vex_\d{8}-\d{6}\.chum5$/);
    expect(result.current.exportReview).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("downloadFvtt() tags its file, so it is not confused with download()'s JSON", async () => {
    // both write .json and are told apart only by what is inside them, which
    // is no help at all in a downloads folder
    api.exportFvtt.mockResolvedValue(new Blob(["{}"]));
    const { result } = await booted(makeCharacter({ id: "c1", name: "Vex" }));

    await act(async () => {
      await result.current.downloadFvtt();
    });

    expect(clicks[0].download).toMatch(/^Vex-fvtt_\d{8}-\d{6}\.json$/);
    expect(result.current.error).toBeNull();
  });

  it("reviews what Foundry leaves out before export and confirms the right format", async () => {
    const differences = [
      { key: "engine.export.fvttAIProgram", params: { name: { tr: "Browse" } } },
    ];
    api.checkFvttExport.mockResolvedValue(differences);
    api.exportFvtt.mockResolvedValue(new Blob(["{}"]));
    const { result } = await booted(makeCharacter({ id: "c1", name: "E-Ghost", metatype: "A.I." }));
    await act(async () => {
      await result.current.downloadFvtt();
    });
    expect(api.checkFvttExport).toHaveBeenCalledWith(result.current.ch);
    expect(result.current.exportReview).toEqual(differences);
    expect(result.current.exportReviewFormat).toBe("fvtt");
    expect(api.exportFvtt).not.toHaveBeenCalled();
    expect(clicks).toEqual([]);
    await act(async () => {
      await result.current.confirmExport();
    });
    expect(api.exportFvtt).toHaveBeenCalledWith(result.current.ch, "ja");
    expect(api.exportChummer).not.toHaveBeenCalled();
    expect(clicks[0].download).toMatch(/^E-Ghost-fvtt_.*\.json$/);
  });

  it("cancels a Foundry omission review without writing a file", async () => {
    api.checkFvttExport.mockResolvedValue([{ key: "engine.export.fvttAIProgram", params: {} }]);
    const { result } = await booted(makeCharacter({ id: "c1" }));
    await act(async () => {
      await result.current.downloadFvtt();
    });
    act(() => {
      result.current.cancelExport();
    });
    expect(result.current.exportReview).toBeNull();
    expect(api.exportFvtt).not.toHaveBeenCalled();
    expect(clicks).toEqual([]);
  });

  it("does not silently export when the Foundry omission check fails", async () => {
    api.checkFvttExport.mockRejectedValue(new Error("offline"));
    const { result } = await booted(makeCharacter({ id: "c1" }));
    await act(async () => {
      await result.current.downloadFvtt();
    });
    expect(result.current.error).toContain("offline");
    expect(api.exportFvtt).not.toHaveBeenCalled();
    expect(clicks).toEqual([]);
  });

  // The Udonarium piece is the one export built entirely in the browser, and
  // the one that puts a second file in its download.
  const PORTRAIT =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

  it("downloadUdonarium() writes a zip holding just the piece when there is no portrait", async () => {
    const { result } = await booted(makeCharacter({ id: "c1", name: "Vex" }));

    await act(async () => {
      await result.current.downloadUdonarium(makeCatalog(), identityTr);
    });

    expect(clicks[0].download).toMatch(/^Vex-udonarium_\d{8}-\d{6}\.zip$/);
    expect(entryNames(new Uint8Array(await blobs[0].arrayBuffer()))).toEqual(["data.xml"]);
  });

  it("downloadUdonarium() carries the portrait beside the piece, named after its hash", async () => {
    const { result } = await booted(makeCharacter({ id: "c1", name: "Vex", portrait: PORTRAIT }));

    await act(async () => {
      await result.current.downloadUdonarium(makeCatalog(), identityTr);
    });

    const bytes = new Uint8Array(await blobs[0].arrayBuffer());
    const names = entryNames(bytes);
    expect(names[0]).toBe("data.xml");
    expect(names[1]).toMatch(/^[0-9a-f]{64}\.png$/);
    // the piece has to point at exactly the file that came with it
    expect(await blobs[0].text()).toContain(names[1].replace(".png", ""));
  });

  it("downloadUdonariumConjured() writes one zip per kind the runner brings along", async () => {
    // spirits, vehicles and drones are three different things to drop on a
    // table, so one click writes three archives rather than one mixed bag
    const { result } = await booted(
      makeCharacter({
        id: "c1",
        name: "Vex",
        derived: {
          spirits: [
            {
              name: "Spirit of Air",
              force: 4,
              services: 2,
              bound: true,
              attributes: { BOD: 2, AGI: 7, REA: 8, STR: 1, CHA: 4, INT: 4, LOG: 3, WIL: 4 },
              skills: [],
            },
          ] as never,
          vehicles: [
            { id: "v1", name: "Van", category: "Trucks", handling: "2/1", body: "15" },
          ] as never,
          drones: [
            { id: "d1", name: "Lynx", category: "Drones: Large", handling: "5", body: "6" },
          ] as never,
        },
      }),
    );

    await act(async () => {
      result.current.downloadUdonariumConjured(makeCatalog(), identityTr);
    });

    expect(clicks.map((c) => c.download.replace(/_\d{8}-\d{6}/, ""))).toEqual([
      "Vex-udonarium-conjured.zip",
      "Vex-udonarium-vehicles.zip",
      "Vex-udonarium-drones.zip",
    ]);
    expect(entryNames(new Uint8Array(await blobs[2].arrayBuffer()))).toEqual(["data.xml"]);
  });

  it("downloadUdonariumConjured() writes nothing for a kind the runner has none of", async () => {
    const { result } = await booted(
      makeCharacter({
        id: "c1",
        name: "Vex",
        derived: {
          drones: [
            { id: "d1", name: "Lynx", category: "Drones: Large", handling: "5", body: "6" },
          ] as never,
        },
      }),
    );

    await act(async () => {
      result.current.downloadUdonariumConjured(makeCatalog(), identityTr);
    });

    expect(clicks).toHaveLength(1);
    expect(clicks[0].download).toMatch(/^Vex-udonarium-drones_\d{8}-\d{6}\.zip$/);
  });

  it("downloadChum5() holds the file back while the player reviews what it would lose", async () => {
    api.exportChummer.mockResolvedValue(new Blob(["<character/>"]));
    const lost = [
      { key: "engine.export.lost", params: { kind: { ui: "engine.kind.weapon" }, count: 1 } },
    ];
    api.checkChummerExport.mockResolvedValue(lost);
    const { result } = await booted();

    await act(async () => {
      await result.current.downloadChum5();
    });
    expect(clicks).toHaveLength(0);
    expect(result.current.exportReview).toEqual(lost);

    await act(async () => {
      await result.current.confirmExport();
    });
    expect(clicks).toHaveLength(1);
    expect(result.current.exportReview).toBeNull();
  });

  it("cancelling the review writes nothing", async () => {
    api.checkChummerExport.mockResolvedValue([{ key: "engine.export.karma", params: {} }]);
    const { result } = await booted();

    await act(async () => {
      await result.current.downloadChum5();
    });
    act(() => result.current.cancelExport());

    expect(result.current.exportReview).toBeNull();
    expect(api.exportChummer).not.toHaveBeenCalled();
  });

  it("an edit after the check drops the now-stale review", async () => {
    api.checkChummerExport.mockResolvedValue([{ key: "engine.export.karma", params: {} }]);
    const { result } = await booted();

    await act(async () => {
      await result.current.downloadChum5();
    });
    expect(result.current.exportReview).not.toBeNull();
    act(() => result.current.setCh({ ...result.current.ch!, name: "Renamed" }));

    expect(result.current.exportReview).toBeNull();
  });

  it("holds the file back for equipment rows the round trip cannot see", async () => {
    // Those rows are held in this browser and were never sent, so the check ran
    // against a character without them and finds nothing — which is how a file
    // missing them used to be written without a word.
    api.exportChummer.mockResolvedValue(new Blob(["<character/>"]));
    api.checkChummerExport.mockResolvedValue([]);
    api.importSheetUrl.mockResolvedValue({
      character: makeCharacter({ id: "sheet" }),
      warnings: [],
      pending_gear: [{ name: "謎の装備", rating: 0, qty: 1, note: "", suggestions: [] }],
    });
    const { result } = await booted();
    await act(async () => {
      await result.current.importSheetUrl("https://docs.google.com/spreadsheets/d/abc/edit");
    });
    expect(result.current.pendingGear).toHaveLength(1);

    await act(async () => {
      await result.current.downloadChum5();
    });
    expect(clicks).toHaveLength(0);
    expect(result.current.exportReview).toEqual([]);

    await act(async () => {
      await result.current.confirmExport();
    });
    expect(clicks).toHaveLength(1);
  });

  it("a failed round-trip check does not stand in the way of the download", async () => {
    api.exportChummer.mockResolvedValue(new Blob(["<character/>"]));
    api.checkChummerExport.mockRejectedValue(new Error("offline"));
    const { result } = await booted();

    await act(async () => {
      await result.current.downloadChum5();
    });

    expect(clicks).toHaveLength(1);
    expect(result.current.error).toBeNull();
  });

  it("downloadXlsx() saves the workbook the server produced", async () => {
    api.exportXlsx.mockResolvedValue(new Blob(["PK"]));
    api.checkXlsxExport.mockResolvedValue([]);
    const { result } = await booted(makeCharacter({ id: "c1", name: "夜叉" }));

    await act(async () => {
      await result.current.downloadXlsx();
    });

    expect(api.exportXlsx).toHaveBeenCalledWith(result.current.ch);
    expect(api.exportChummer).not.toHaveBeenCalled();
    expect(clicks[0].download).toMatch(/^夜叉_\d{8}-\d{6}\.xlsx$/);
    expect(result.current.error).toBeNull();
  });

  it("confirming the review writes the format that was checked, not the other one", async () => {
    api.exportXlsx.mockResolvedValue(new Blob(["PK"]));
    api.checkXlsxExport.mockResolvedValue([
      {
        key: "engine.export.xlsxNoRoom",
        params: { kind: { ui: "engine.kind.quality" }, room: 10, dropped: 2 },
      },
    ]);
    const { result } = await booted(makeCharacter({ id: "c1", name: "夜叉" }));

    await act(async () => {
      await result.current.downloadXlsx();
    });
    expect(clicks).toHaveLength(0);

    await act(async () => {
      await result.current.confirmExport();
    });
    expect(api.exportXlsx).toHaveBeenCalled();
    expect(api.exportChummer).not.toHaveBeenCalled();
    expect(clicks[0].download).toMatch(/^夜叉_\d{8}-\d{6}\.xlsx$/);
  });

  it("a refused .xlsx export is a message, not an unhandled rejection", async () => {
    api.exportXlsx.mockRejectedValue(new Error(""));
    api.checkXlsxExport.mockResolvedValue([]);
    const { result } = await booted();

    await act(async () => {
      await result.current.downloadXlsx();
    });

    expect(clicks).toHaveLength(0);
    expect(result.current.error).toBeTruthy();
  });

  it("a refused .chum5 export is a message, not an unhandled rejection", async () => {
    api.exportChummer.mockRejectedValue(new Error(""));
    api.checkChummerExport.mockResolvedValue([]);
    const { result } = await booted();

    await act(async () => {
      await result.current.downloadChum5();
    });

    expect(result.current.error).toBe(MESSAGES.ja["app.err.export"]);
    expect(clicks).toHaveLength(0);
  });
});

describe("useCharacterEditor.onPortraitFile", () => {
  const image = (bytes: number, type = "image/png") =>
    new File([new Uint8Array(bytes)], "face.png", { type });

  it("refuses a file that is not an image before reading a byte of it", async () => {
    const { result } = await booted();

    await act(async () => {
      await result.current.onPortraitFile(new File(["x"], "notes.txt", { type: "text/plain" }));
    });

    expect(result.current.error).toBe(MESSAGES.ja["app.err.notImage"]);
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("refuses an SVG, which the server would not keep as a portrait", async () => {
    const { result } = await booted();

    await act(async () => {
      await result.current.onPortraitFile(image(8, "image/svg+xml"));
    });

    expect(result.current.error).toBe(MESSAGES.ja["app.err.notImage"]);
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("refuses an image over 3MB", async () => {
    // it would be base64'd into the character and posted on every patch
    const { result } = await booted();

    await act(async () => {
      await result.current.onPortraitFile(image(3_000_001));
    });

    expect(result.current.error).toBe(MESSAGES.ja["app.err.imageTooBig"]);
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("patches an accepted image in as a data URL", async () => {
    api.patch.mockImplementation(async (_id: string, body: Record<string, unknown>) =>
      makeCharacter({ id: "c1", name: "Runner", ...body }),
    );
    const { result } = await booted();

    await act(async () => {
      await result.current.onPortraitFile(image(8));
    });

    const body = api.patch.mock.calls[0][1] as { portrait: string };
    expect(body.portrait.startsWith("data:image/png;base64,")).toBe(true);
  });

  it("turns an unreadable file into a message", async () => {
    const real = globalThis.FileReader;
    class Failing {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      error = new Error("");
      result = "";
      readAsDataURL() {
        this.onerror?.();
      }
    }
    globalThis.FileReader = Failing as unknown as typeof FileReader;
    try {
      const { result } = await booted();
      await act(async () => {
        await result.current.onPortraitFile(image(8));
      });
      expect(result.current.error).toBe(MESSAGES.ja["app.err.portraitRead"]);
    } finally {
      globalThis.FileReader = real;
    }
  });
});

describe("useCharacterEditor failure paths", () => {
  it("a catalog that will not load is reported, not swallowed", async () => {
    api.catalog.mockRejectedValue(new Error(""));

    const { result } = renderHook(() => useCharacterEditor());

    await waitFor(() => expect(result.current.error).toBe(MESSAGES.ja["app.err.boot"]));
    expect(result.current.ch).toBeNull();
  });

  it("a stored id that will not open falls back to a fresh character", async () => {
    // the record exists in the roster but is unreadable; booting into a null
    // character would leave the editor with nothing on screen
    localStorage.setItem("lastCharacterId", "saved");
    api.list.mockResolvedValue([{ id: "saved", name: "Saved" }]);
    api.get.mockRejectedValue(new Error("corrupt"));
    api.create.mockResolvedValue(makeCharacter({ id: "new", name: "Runner" }));

    const { result } = renderHook(() => useCharacterEditor());

    await waitFor(() => expect(result.current.ch?.id).toBe("new"));
    expect(result.current.error).toBeNull();
  });

  it("openCharacter reports a failure and keeps the current character", async () => {
    const { result } = await booted();
    api.get.mockRejectedValue(new Error(""));

    await act(async () => {
      await result.current.openCharacter("other");
    });

    expect(result.current.error).toBe(MESSAGES.ja["app.err.load"]);
    expect(result.current.ch?.id).toBe("c1");
  });

  it("a failed duplicate is reported and opens nothing", async () => {
    const opened = vi.fn();
    api.create.mockResolvedValue(makeCharacter({ id: "c1", name: "Runner" }));
    const { result } = renderHook(() => useCharacterEditor({ onCharacterOpened: opened }));
    await waitFor(() => expect(result.current.ch?.id).toBe("c1"));
    opened.mockClear();
    vi.spyOn(window, "prompt").mockReturnValue("Copy");
    api.import.mockRejectedValue(new Error(""));

    await act(async () => {
      await result.current.duplicateCurrent();
    });

    expect(result.current.error).toBe(MESSAGES.ja["app.err.duplicate"]);
    expect(opened).not.toHaveBeenCalled();
  });

  it("a share link that cannot be built clears the notice left by the last one", async () => {
    // the notice is a caveat about a link that worked; leaving it up next to
    // a red error says the failed link has a dropped portrait
    const { result } = await booted(
      makeCharacter({ id: "c1", name: "Runner", portrait: "data:," }),
    );

    await act(async () => {
      await result.current.copyShareLink();
    });
    expect(result.current.notice).toBe(MESSAGES.ja["share.portrait"]);

    const ch = result.current.ch!;
    (ch as unknown as { self: unknown }).self = ch; // will not serialise
    await act(async () => {
      await result.current.copyShareLink();
    });

    expect(result.current.notice).toBeNull();
    expect(result.current.error).not.toBeNull();
  });
});

describe("creation completion review", () => {
  it("opens and cancels the review without mutating the character", async () => {
    const { result } = await booted();
    await act(async () => {
      await result.current.requestCareerReview();
    });
    expect(result.current.careerReview).toBe(result.current.ch);
    expect(api.patch).not.toHaveBeenCalled();
    act(() => result.current.cancelCareerReview());
    expect(result.current.careerReview).toBeNull();
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("waits for pending edits and reviews the committed result", async () => {
    const { result } = await booted();
    const pending = deferred<Character>();
    api.patch.mockReturnValueOnce(pending.promise);
    let patching!: Promise<void>;
    let reviewing!: Promise<void>;
    act(() => {
      patching = result.current.patch({ name: "Updated" });
      reviewing = result.current.requestCareerReview();
    });
    expect(result.current.careerReview).toBeNull();
    const updated = makeCharacter({ id: "c1", name: "Updated" });
    await act(async () => {
      pending.resolve(updated);
      await patching;
      await reviewing;
    });
    expect(result.current.careerReview?.name).toBe("Updated");
  });

  it("confirms once, preserves undo, and ignores a second simultaneous confirmation", async () => {
    const { result } = await booted();
    await act(async () => {
      await result.current.requestCareerReview();
    });
    const pending = deferred<Character>();
    api.patch.mockReturnValueOnce(pending.promise);
    let first!: Promise<void>;
    let second!: Promise<void>;
    act(() => {
      first = result.current.confirmCareerReview();
      second = result.current.confirmCareerReview();
    });
    await act(async () => {
      pending.resolve(makeCharacter({ id: "c1", career: true }));
      await first;
      await second;
    });
    expect(api.patch).toHaveBeenCalledExactlyOnceWith("c1", { career: true });
    expect(result.current.careerReview).toBeNull();
    expect(result.current.history.counts.undo).toBe(1);
  });

  it("invalidates the review after an edit or a character switch", async () => {
    const { result } = await booted();
    await act(async () => {
      await result.current.requestCareerReview();
    });
    api.patch.mockResolvedValueOnce(makeCharacter({ id: "c1", name: "Changed" }));
    await act(async () => {
      await result.current.patch({ name: "Changed" });
    });
    expect(result.current.careerReview).toBeNull();
    await act(async () => {
      await result.current.confirmCareerReview();
    });
    expect(api.patch).toHaveBeenCalledTimes(1);
    await act(async () => {
      await result.current.requestCareerReview();
    });
    api.get.mockResolvedValueOnce(makeCharacter({ id: "other" }));
    await act(async () => {
      await result.current.openCharacter("other");
    });
    expect(result.current.careerReview).toBeNull();
  });

  it("keeps the review available when the transition fails", async () => {
    const { result } = await booted();
    await act(async () => {
      await result.current.requestCareerReview();
    });
    api.patch.mockRejectedValueOnce(new Error("Transition failed"));
    await act(async () => {
      await result.current.confirmCareerReview();
    });
    expect(result.current.careerReview).not.toBeNull();
    expect(result.current.error).toContain("Transition failed");
    expect(result.current.ch?.career).not.toBe(true);
  });
});
