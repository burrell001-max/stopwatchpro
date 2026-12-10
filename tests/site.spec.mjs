/* One workflow of this site, run in a Browserless managed browser: open the home
   page, follow the Stopwatch link, and check the tool page renders.

   Needs BROWSERLESS_TOKEN (see tests/.env.example). Without it the check skips,
   so nothing runs until a token is there. */

import { test, expect } from "@playwright/test";
import { connectBrowserless, newBrowserlessPage, browserlessSkipReason } from "./browserless.mjs";

/* BROWSERLESS_SITE checks another copy of the site. */
const SITE = (process.env.BROWSERLESS_SITE || "https://stopwatchpro.xyz/").replace(/\/+$/, "/");

const skip = browserlessSkipReason();

test.describe("Browserless", () => {
  test.skip(Boolean(skip), skip);
  test.setTimeout(180_000);

  let browser;
  let page;

  test.beforeAll(async () => {
    browser = await connectBrowserless();
    page = await newBrowserlessPage(browser);
  });

  test.afterAll(async () => {
    if (browser) await browser.close();
  });

  test("the home page opens and the stopwatch loads", async () => {
    await page.goto(SITE, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await expect(page.locator("h1")).toContainText("Free Online Stopwatch", { timeout: 30_000 });

    await page.locator('a[href="stopwatch.html"]').first().click();
    await expect(page).toHaveURL(/stopwatch\.html$/, { timeout: 60_000 });
    await expect(page.locator("#app h1")).toHaveText("Stopwatch", { timeout: 30_000 });
  });
});