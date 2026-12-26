import { expect, test } from "@playwright/test";

/**
 * The manual is the one page here that is plain HTML in `public/`, and the one
 * whose assets are addressed relatively — `img/…`, so that the same directory
 * also works at the GitHub Pages prefix. Relative links are decided by the URL
 * the browser settles on, which no unit test and no header check can see: with
 * `/manual` rewritten rather than redirected, every screenshot resolved to
 * `/img/…` and 404'd while the page itself still returned 200.
 */
test("the manual loads every screenshot from the short URL", async ({ page }) => {
  const missing: string[] = [];
  page.on("response", (res) => {
    if (res.status() >= 400) missing.push(`${res.status()} ${res.url()}`);
  });

  await page.goto("/manual");
  // the redirect, not a rewrite: relative assets hang off this path
  await expect(page).toHaveURL(/\/manual\/index\.html$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/利用マニュアル/);

  const images = page.locator("figure img");
  expect(await images.count()).toBeGreaterThan(10);
  const broken = await images.evaluateAll((all) =>
    all
      .filter((img) => !(img as HTMLImageElement).naturalWidth)
      .map((img) => img.getAttribute("src")),
  );
  expect(broken).toEqual([]);
  expect(missing).toEqual([]);
});

test("English help opens the English manual and both editions link back", async ({ page }) => {
  await page.goto("/?lang=en");
  const help = page.getByRole("link", { name: "How to use", exact: true });
  await expect(help).toHaveAttribute("href", "/manual/en");
  await page.goto("/manual/en");
  await expect(page).toHaveURL(/\/manual\/en\/index\.html$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const pictures = page.locator("figure img");
  expect(await pictures.count()).toBeGreaterThan(10);
  expect(
    await pictures.evaluateAll((images) =>
      images.every((img) => (img as HTMLImageElement).naturalWidth && img.getAttribute("alt")),
    ),
  ).toBe(true);
  expect(
    await page
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .filter((link) => !document.getElementById((link as HTMLAnchorElement).hash.slice(1)))
          .map((link) => link.textContent),
      ),
  ).toEqual([]);
  await page.getByRole("link", { name: "日本語" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await page.getByRole("link", { name: "English player guide" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the English manual fits narrow screens and printed pages", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/manual/en/");
  await expect(page.locator("figure img")).toHaveCount(15);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("navigation", { includeHidden: true })).toBeHidden();
  await expect(page.locator("#backup")).toBeVisible();
});
