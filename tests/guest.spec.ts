import { test, expect } from "@playwright/test";

const songPath = "/songs/e2e-song";

test.use({ locale: "en-US", permissions: ["clipboard-read", "clipboard-write"] });

test.describe("without an account", () => {
  test("browse, search and read a mezmur", async ({ page }) => {
    await page.goto("/songs");
    await expect(page.locator(`a[href="${songPath}"]`).first()).toBeVisible();

    await page.goto("/search");
    await page.locator("main input").first().pressSequentially("wonderful");
    await expect(page.locator(`a[href="${songPath}"]`).first()).toBeVisible();

    await page.goto(songPath);
    await expect(page.getByText("ክብርህ ምስጋናህ ለዘላለም ይሁን").first()).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("share and download a PDF", async ({ page }) => {
    await page.goto(songPath);
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "PDF" }).click();
    expect((await download).suggestedFilename()).toMatch(/\.pdf$/);

    // The Share button in the row above the lyrics copies the link
    await page.getByRole("button", { name: "Share", exact: true }).last().click();
    await expect(page.getByText("Copied").first()).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("saved pages offer sign-in", async ({ page }) => {
    for (const path of ["/my/favorites", "/my/playlists"]) {
      await page.goto(path);
      await expect(page.locator(`main a[href="/login?callbackUrl=${path}"]`)).toBeVisible();
    }
  });

  test("login page can be skipped", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Continue without an account" }).click();
    await expect(page).toHaveURL(/\/songs$/);
  });
});

test("saving asks for an account, then returns to the mezmur", async ({ page }) => {
  await page.goto(songPath);
  await page.getByRole("button", { name: "Favorite" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Register" }).click();
  await expect(page).toHaveURL(/\/register\?callbackUrl=/);

  const email = `guest-${Date.now()}@example.com`;
  const password = "Str0ng-Passw0rd!";
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="text"]').first().fill("Test Guest");
  await page.locator('input[type="password"]').nth(0).fill(password);
  await page.locator('input[type="password"]').nth(1).fill(password);
  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/\/login\?callbackUrl=/);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(new RegExp(`${songPath}$`));
  const saved = page.waitForResponse((r) => r.url().endsWith("/favorite") && r.ok());
  await page.getByRole("button", { name: "Favorite" }).click();
  await saved;
  await page.goto("/my/favorites");
  await expect(page.locator(`a[href="${songPath}"]`).first()).toBeVisible();
});

test("login ignores return links to other sites", async ({ page }) => {
  await page.goto("/login?callbackUrl=//evil.example");
  await expect(page.locator('a[href="/register"]')).toBeVisible();
});
