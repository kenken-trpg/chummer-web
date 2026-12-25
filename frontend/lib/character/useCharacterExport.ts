import { useEffect, useRef, useState } from "react";
import { getAllCharacters, recordBackup } from "@/lib/character/local-store";
import { api } from "@/lib/api";
import { writeBulkBackup } from "@/lib/character/bulk-backup";
import { exportFilename } from "@/lib/character/export-filename";
import { buildShareUrl, SHARE_URL_WARN } from "@/lib/character/share";
import { portraitsOf } from "@/lib/character/portrait";
import { errorMessage } from "@/lib/errors";
import type { Catalog, Character } from "@/lib/types";
import {
  type UdonariumOptions,
  buildUdonariumConjured,
  buildUdonariumVehicles,
  buildUdonariumXml,
  portraitEntry,
} from "@/lib/udonarium";
import { type ZipEntry, zipFiles } from "@/lib/zip";
import { type Notice } from "@/lib/engine-notices";
import type { UiFn } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/messages";

/** The export formats the character is checked before being written to. */
export type ExportFormat = "chum5" | "xlsx" | "fvtt";

/**
 * Losses that do not stop an export on their own. Chummer saves every
 * character back with its settings' books (`Settings.Books`), so nearly every
 * .chum5 would say so — a review on every export is one players learn to
 * click past. Said alongside anything that does stop it.
 */
const QUIET = new Set(["engine.export.chum5Books", "engine.export.chum5BooksAll"]);

/** Hand the browser a file. The three download paths differed only in what
 *  they put in the blob and what they called it. */
function offer(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/**
 * Every way the open character leaves this app: the four downloads, the
 * export review that stands between checked formats and the file, the share
 * link and the clipboard.
 *
 * Owns only what those need — the pending review and the "copied" flash.
 * The character, the messages and the words come from
 * {@link useCharacterEditor}, which is also where the result is spread into
 * the editor's own shape, so no component sees this hook.
 *
 * `pendingGearCount` is the import's unsettled 装備 rows: they are held in
 * this browser and were never sent, so the round-trip check cannot see them
 * and this hook has to be told.
 */
export function useCharacterExport(opts: {
  ch: Character | null;
  ui: UiFn;
  locale: Locale;
  pendingGearCount: number;
  waitForIdle?: () => Promise<void>;
  setError: (message: string | null) => void;
  setNotice: (message: string | null) => void;
}) {
  const { ch, ui, locale, pendingGearCount, setError, setNotice } = opts;
  const [backupVersion, setBackupVersion] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  /** the timer that clears `copied`. Cancelled on unmount, so it cannot fire a
   *  state update into a torn-down tree (in tests: after the DOM is gone), and
   *  on a second copy, so the new flash gets its full two seconds. */
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    [],
  );
  /** what the file would lose, while the player decides whether to export it
   *  anyway. Tied to the exact state it was checked against: any edit (or
   *  switching character) makes it stale, and a stale review is dropped. */
  const [review, setExportReview] = useState<{
    of: Character;
    format: ExportFormat;
    differences: Notice[];
  } | null>(null);
  const exportReview = review && review.of === ch ? review.differences : null;
  /** Which format the pending review was asked for, so the panel can name it. */
  const exportReviewFormat = review && review.of === ch ? review.format : null;

  async function downloadAll() {
    try {
      await opts.waitForIdle?.();
      const characters = await getAllCharacters();
      if (!characters.length) {
        setNotice(ui("app.bulk.empty"));
        return;
      }
      offer(
        new Blob([writeBulkBackup(characters)], { type: "application/json" }),
        exportFilename("chummer-web-backup", "json"),
      );
      const recorded = await Promise.allSettled(
        characters.map((character) => recordBackup(character)),
      );
      setBackupVersion((version) => version + 1);
      setNotice(
        recorded.every((result) => result.status === "fulfilled" && result.value)
          ? ui("app.bulk.saved", { count: characters.length })
          : ui("app.backup.recordFailed"),
      );
    } catch (e) {
      setError(errorMessage(e, ui, "app.err.export"));
    }
  }

  async function download() {
    if (!ch) return;
    try {
      offer(
        new Blob([JSON.stringify(ch, null, 2)], { type: "application/json" }),
        exportFilename(ch.name, "json"),
      );
    } catch (e) {
      setError(errorMessage(e, ui, "app.err.export"));
      return;
    }
    try {
      if (!(await recordBackup(ch))) throw new Error("Character no longer stored");
      setBackupVersion((version) => version + 1);
    } catch {
      setNotice(ui("app.backup.recordFailed"));
    }
  }

  /**
   * Export a file the character has to be read back out of — after asking the
   * server what reading it back would change. A clean round trip saves straight
   * away; otherwise the differences wait in `exportReview` for
   * {@link confirmExport} or {@link cancelExport}. Existing .chum5 and .xlsx
   * downloads remain available when their round-trip checks fail.
   *
   * A .chum5 loses what Chummer has no field for,
   * and the キャラシテンプレート .xlsx loses rather more — it is a fixed grid with
   * one free-text column for all the equipment — so both are worth a look
   * before the file is written. Foundry uses known omissions instead of a
   * round-trip comparison; its check must succeed before downloading.
   */
  async function downloadChum5() {
    await checkThenSave("chum5");
  }

  /** Export the character as a キャラシテンプレート-shaped .xlsx. */
  async function downloadXlsx() {
    await checkThenSave("xlsx");
  }

  async function checkThenSave(format: ExportFormat) {
    if (!ch) return;
    const check = {
      chum5: api.checkChummerExport,
      xlsx: api.checkXlsxExport,
      fvtt: api.checkFvttExport,
    }[format];
    let differences: Notice[];
    try {
      differences = await check(ch);
    } catch (e) {
      if (format === "fvtt") {
        setError(errorMessage(e, ui, "app.err.export"));
        return;
      }
      differences = [];
    }
    // Gear rows waiting to be confirmed are a reason to stop as well, and the
    // round trip cannot see them: they are held in this browser and were never
    // sent, so what it checked is a character that does not have them. A file
    // written now leaves them out, which is worth saying before it is written.
    if (differences.some((n) => !QUIET.has(n.key)) || pendingGearCount) {
      setExportReview({ of: ch, format, differences });
      return;
    }
    await save(format);
  }

  async function confirmExport() {
    const format = review?.format ?? "chum5";
    setExportReview(null);
    await save(format);
  }

  function cancelExport() {
    setExportReview(null);
  }

  /**
   * The .chum5 pointed at a Chummer settings file of its own, and that file.
   * Chummer keeps the books and a preset's rules in the settings file, not the
   * character, so a save it writes back under a shipped preset carries the
   * preset's; with this file installed in Chummer's settings folder they
   * survive. Its own button, and in the review, rather than the default: a
   * save naming a file Chummer does not have asks about it on every open.
   */
  async function downloadChum5WithSettings() {
    setExportReview(null);
    if (!ch) return;
    try {
      const settings = await api.exportChummerSettings(ch);
      const blob = await api.exportChummer(ch, { settingsFile: true });
      offer(settings.blob, settings.filename);
      offer(blob, exportFilename(ch.name, "chum5"));
    } catch (e) {
      setError(errorMessage(e, ui, "app.err.export"));
    }
  }

  async function save(format: ExportFormat) {
    if (!ch) return;
    try {
      const blob = await (format === "fvtt"
        ? api.exportFvtt(ch, locale)
        : format === "chum5"
          ? api.exportChummer(ch)
          : api.exportXlsx(ch));
      offer(
        blob,
        format === "fvtt"
          ? exportFilename(ch.name, "json", { tag: "fvtt" })
          : exportFilename(
              ch.name,
              format === "chum5" && ch.build_method === "LifeModule" ? "zip" : format,
            ),
      );
    } catch (e) {
      setError(errorMessage(e, ui, "app.err.export"));
    }
  }

  /**
   * Save the character as an Udonarium piece: a zip holding one `data.xml`.
   *
   * A zip, because only a zip goes in both ways. Dropping a file on the table
   * reads a bare `.xml`, but the 「ZIP読込」 file input unzips whatever it is
   * handed and dies on a plain xml with "End of central directory not found",
   * its `accept` list notwithstanding. Checked against udonarium.app 1.17.4.
   *
   * Built here rather than on the server: the palette comes out of `derived`,
   * which this browser already has.
   */
  async function downloadUdonarium(
    catalog: Catalog,
    tr: (n: string) => string,
    opts: UdonariumOptions = {},
  ) {
    if (!ch) return;
    // The character's own portrait rides along as a second entry, named after
    // its hash, which is what the piece points at. A portrait that cannot be
    // read is not worth failing the export over — the piece just gets the
    // blank silhouette.
    const image = await portraitEntry(portraitsOf(ch)[0] ?? "").catch(() => null);
    const xml = buildUdonariumXml(ch, catalog, tr, locale, { ...opts, image });
    const files: ZipEntry[] = [{ name: "data.xml", content: xml }];
    if (image) files.push(image.file);
    offer(zipFiles(files), exportFilename(ch.name, "zip", { tag: "udonarium" }));
  }

  /**
   * Save every bound spirit and registered sprite as one zip, a piece each.
   *
   * Udonarium reads every xml an archive holds — checked against
   * udonarium.app 1.17.4 — so a summoner's whole retinue goes on the table in
   * one drop instead of one file per spirit.
   */
  function downloadUdonariumConjured(catalog: Catalog, tr: (n: string) => string) {
    if (!ch) return;
    // One click, one zip per kind: the retinue, the vehicles and the drones
    // are three different things to drop on a table, and Udonarium reads a
    // whole archive at once. A kind the character has none of writes nothing.
    const archives: [string, { name: string; content: string }[]][] = [
      ["udonarium-conjured", buildUdonariumConjured(ch, catalog, tr, locale)],
      ["udonarium-vehicles", buildUdonariumVehicles(ch, catalog, tr, locale, "vehicles")],
      ["udonarium-drones", buildUdonariumVehicles(ch, catalog, tr, locale, "drones")],
    ];
    for (const [tag, files] of archives) {
      if (!files.length) continue;
      offer(zipFiles(files), exportFilename(ch.name, "zip", { tag }));
    }
  }

  /** Save JSON for Foundry VTT's shadowrun5e Chummer importer, in the screen's language. */
  async function downloadFvtt() {
    await checkThenSave("fvtt");
  }

  /**
   * Copy a read-only `/share?lang=en#c=…` link for the current character. The state
   * lives entirely in the fragment — nothing is uploaded — so the only limit
   * is URL length; past {@link SHARE_URL_WARN} we still copy but say so.
   */
  async function copyShareLink() {
    if (!ch) return;
    try {
      const url = await buildShareUrl(ch, window.location.href, locale);
      await copyText(url, "share");
      // the copy worked — these are caveats about the link, not failures
      const notes: string[] = [];
      if (url.length > SHARE_URL_WARN) notes.push(ui("share.long", { length: url.length }));
      if (portraitsOf(ch).length) notes.push(ui("share.portrait"));
      setNotice(notes.length ? notes.join(" ") : null);
    } catch (e) {
      setNotice(null);
      setError(errorMessage(e, ui, "share.err.build"));
    }
  }

  async function copyText(text: string, tag: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(tag);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(null), 2000);
  }

  return {
    backupVersion,
    exportReview,
    exportReviewFormat,
    copied,
    download,
    downloadAll,
    downloadChum5,
    downloadXlsx,
    downloadFvtt,
    downloadUdonarium,
    downloadUdonariumConjured,
    confirmExport,
    downloadChum5WithSettings,
    cancelExport,
    copyText,
    copyShareLink,
  };
}
