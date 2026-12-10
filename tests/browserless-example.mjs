/* Minimal runnable example: open a public page in a Browserless browser and
   print its title. No local browser is used.

     BROWSERLESS_TOKEN=... node browserless-example.mjs
     BROWSERLESS_TOKEN=... node browserless-example.mjs https://stopwatchpro.xyz/

   On Windows PowerShell:
     $env:BROWSERLESS_TOKEN = 'your token'; node browserless-example.mjs
   Or keep the token in tests/.env and run: node --env-file=.env browserless-example.mjs */

import { connectBrowserless, newBrowserlessPage, BROWSERLESS_SETUP_HINT } from "./browserless.mjs";

const url = process.argv[2] || process.env.BROWSERLESS_PAGE || "https://example.com/";

let browser;
try {
  browser = await connectBrowserless();
  const page = await newBrowserlessPage(browser);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  console.log("Browserless answered: " + (await page.title()) + " (" + page.url() + ")");
} catch (error) {
  console.error("Browserless did not answer: " + error.message);
  if (!process.env.BROWSERLESS_TOKEN) console.error(BROWSERLESS_SETUP_HINT);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
}