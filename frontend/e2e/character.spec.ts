import { expect, test } from "@playwright/test";
import { currentCharacter, openExportMenu, waitForEditor, watchCsp } from "./helpers";

/**
 * The one flow the unit suite structurally cannot cover: a character is created
 * by the Python engine, stored in the browser's IndexedDB, survives a reload,
 * and comes back out as a Chummer-compatible `.chum5`.
 *
 * Every step here crosses a boundary that is mocked in vitest — `lib/api` is
 * `vi.mock`ed, `local-store` is a Map, and jsdom has no IndexedDB at all. If
 * this passes, the app actually works end to end.
 */

test("a character survives a reload and exports to .chum5", async ({ page }) => {
  await page.goto("/");
  await waitForEditor(page);

  const name = page.getByRole("textbox", { name: "キャラクター名" });
  await name.fill("Testrunner");
  // the editor patches on blur, so move focus before asserting anything
  await name.blur();
  await expect.poll(async () => (await currentCharacter(page)).name).toBe("Testrunner");

  // Edit through the engine: pick a metatype and let the sidebar totals move.
  // exact: the priority table's Heritage cells read 全てのメタタイプ, and the
  // tab labels are short enough that a substring match reaches into the panel
  await page.getByRole("button", { name: "メタタイプ", exact: true }).click();
  await page.getByRole("button", { name: /Ork/ }).first().click();
  await expect.poll(async () => (await currentCharacter(page)).metatype).toBe("Ork");

  await page.getByRole("button", { name: "能力値", exact: true }).click();
  const body = page.getByRole("slider").first();
  const before = Number(await body.inputValue());
  await body.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(async () => (await currentCharacter(page)).attributes.BOD).toBe(before + 1);

  // A reload proves IndexedDB, not React state: the roster picker is populated
  // from storage on boot and `lastCharacterId` decides which one opens.
  await page.reload();
  await waitForEditor(page);
  await expect(page.getByRole("textbox", { name: "キャラクター名" })).toHaveValue("Testrunner");
  await expect(page.getByRole("combobox", { name: "保存済みキャラクター" })).toContainText(
    "Testrunner",
  );
  await expect.poll(async () => (await currentCharacter(page)).metatype).toBe("Ork");
  await expect.poll(async () => (await currentCharacter(page)).attributes.BOD).toBe(before + 1);

  // The export round-trips the stored state through the backend's XML writer.
  await openExportMenu(page);
  const download = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: ".chum5書出", exact: true }).click(),
  ]).then(([d]) => d);

  // the name carries when it was written, so two exports do not collide;
  // `lib/character/export-filename.test.ts` pins the stamp's shape
  expect(download.suggestedFilename()).toMatch(/^Testrunner_\d{8}-\d{6}\.chum5$/);
});

test("the sheet renders and a share link round-trips through the URL fragment", async ({
  page,
  context,
  browser,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await waitForEditor(page);
  await page.getByRole("textbox", { name: "キャラクター名" }).fill("Sharetest");
  await page.getByRole("textbox", { name: "キャラクター名" }).blur();
  await expect.poll(async () => (await currentCharacter(page)).name).toBe("Sharetest");

  // exact: the toolbar also has a "シート表示" button
  await page.getByRole("button", { name: "シート", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "レイアウト" })).toBeVisible();

  await page.locator(".locale-switch select").first().selectOption("en");
  await page.getByRole("button", { name: "Share link", exact: true }).click();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(url).search).toBe("?lang=en");

  // The whole character rides in the fragment, which never reaches the server —
  // so this must render with no roster and no backend character lookup.
  const visitor = await browser.newPage({ locale: "ja-JP" });
  await visitor.goto(new URL("/", url).href);
  await visitor.evaluate(() => localStorage.setItem("chummer-web:locale", "ja"));
  await visitor.goto(url);
  await expect(visitor.locator("html")).toHaveAttribute("lang", "en");
  expect(await visitor.evaluate(() => localStorage.getItem("chummer-web:locale"))).toBe("ja");
  await expect(visitor.getByText("Sharetest").first()).toBeVisible();

  const legacy = new URL(url);
  legacy.search = "";
  await visitor.goto(legacy.href);
  await expect(visitor.locator(".locale-switch select")).toHaveValue("ja");
  await visitor.locator(".locale-switch select").selectOption("en");
  await visitor.reload();
  expect(new URL(visitor.url()).hash === legacy.hash).toBe(true);
  await expect(visitor.getByText("Sharetest").first()).toBeVisible();
  await visitor.close();
});

test("a .chum5 written by this app is readable by it again", async ({ page }) => {
  // The export half is covered above. What nothing else reaches is the reader:
  // the backend parses XML produced by another program, and every unit test
  // that touches this path mocks either the fetch or the file. Round-tripping
  // our own writer's output through our own reader is the cheapest way to
  // exercise both for real — and it fails loudly if either side drifts.
  await page.goto("/");
  await waitForEditor(page);

  // Hold the real engine response to exercise the interval where the name
  // field already says Roundtrip but exporting would still use Runner.
  let release!: () => void;
  let started!: () => void;
  const responseGate = new Promise<void>((resolve) => (release = resolve));
  const patchStarted = new Promise<void>((resolve) => (started = resolve));
  await page.route("**/api/characters/patch", async (route) => {
    const response = await route.fetch();
    started();
    await responseGate;
    await route.fulfill({ response });
  });
  const name = page.getByRole("textbox", { name: "キャラクター名" });
  await name.fill("Roundtrip");
  await name.blur();
  await patchStarted;
  try {
    await expect(name).toHaveValue("Roundtrip");
    expect((await currentCharacter(page)).name).not.toBe("Roundtrip");
  } finally {
    release();
  }
  await expect.poll(async () => (await currentCharacter(page)).name).toBe("Roundtrip");

  await openExportMenu(page);
  const download = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: ".chum5書出", exact: true }).click(),
  ]).then(([d]) => d);
  // saveAs, not path(): Playwright's temp file has no extension, and the
  // editor picks its reader off the file name
  const chum5 = test.info().outputPath("Roundtrip.chum5");
  await download.saveAs(chum5);

  // the hidden input is what the toolbar button clicks
  // by name, not by type: the editor has more than one file input now
  await page.getByLabel("読込 (JSON/.chum5/.xlsx)", { exact: true }).setInputFiles(chum5);

  // a second character with the same name: the import minted a new id rather
  // than overwriting the one that produced the file
  const roster = page.getByRole("combobox", { name: "保存済みキャラクター" });
  await expect(roster.getByRole("option", { name: /Roundtrip/ })).toHaveCount(2);
  await expect(name).toHaveValue("Roundtrip");

  // and it survives a reload, so the imported character reached IndexedDB
  await page.reload();
  await waitForEditor(page);
  await expect(page.getByRole("textbox", { name: "キャラクター名" })).toHaveValue("Roundtrip");
});

test("pages run under a nonce CSP without tripping it", async ({ page }) => {
  // A violation is a console error in Chromium ("Refused to execute inline
  // script …"), and a blocked bootstrap would leave the page dead rather than
  // failing loudly — so collect them, then prove the app actually hydrated.
  const violations = watchCsp(page);

  const response = await page.goto("/");
  const csp = response?.headers()["content-security-policy"] ?? "";
  const scriptSrc = csp.split("; ").find((part) => part.startsWith("script-src ")) ?? "";
  const nonce = /'nonce-([^']+)'/.exec(scriptSrc)?.[1];
  expect(nonce).toBeTruthy();
  expect(scriptSrc).not.toContain("'unsafe-inline'");

  await waitForEditor(page);

  // every script Next wrote into the document carries this request's nonce
  const nonces = await page.$$eval("script", (tags) => tags.map((tag) => tag.nonce));
  expect(nonces.length).toBeGreaterThan(0);
  expect(new Set(nonces)).toEqual(new Set([nonce]));

  // and a second request gets a different one
  const again = await page.request.get("/");
  expect(again.headers()["content-security-policy"]).not.toContain(`'nonce-${nonce}'`);

  expect(violations).toEqual([]);
});
