import { expect, test } from "@playwright/test";

test("switching language preserves the editor and replaces the current URL", async ({ page }) => {
  await page.goto("/?ref=discord&lang=en&lang=ja");
  const name = page.getByRole("textbox", { name: "Character name" });
  await name.fill("夜叉 Runner");
  const length = await page.evaluate(() => history.length);
  await page.locator(".locale-switch select").first().selectOption("ja");
  await expect(page.getByRole("textbox", { name: "キャラクター名" })).toHaveValue("夜叉 Runner");
  expect(await page.evaluate(() => history.length)).toBe(length);
  expect(new URL(page.url()).search).toBe("?ref=discord&lang=ja");
  await page.reload();
  await expect(page.locator(".locale-switch select").first()).toHaveValue("ja");
});

test("English starts without access to localStorage", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Disabled", "SecurityError");
      },
    });
  });
  await page.goto("/?lang=en");
  await expect(page.getByRole("textbox", { name: "Character name" })).toBeEditable();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
