/* The Browserless connection, in one place for the example and the check.

   Browserless runs the browser; this machine only drives it over Chrome's
   DevTools Protocol, so no local browser binaries are needed.

   Docs: https://docs.browserless.io/baas/quick-start
   The token comes from BROWSERLESS_TOKEN and is never written into the repo. */

import { chromium } from "@playwright/test";

/* The bare host is Browserless' CDP path for Chromium. BROWSERLESS_ENDPOINT
   moves the session to another region, for example
   wss://production-ams.browserless.io (Amsterdam) or ...-lon (London). */
const DEFAULT_ENDPOINT = "wss://production-sfo.browserless.io";

export const BROWSERLESS_TOKEN = (process.env.BROWSERLESS_TOKEN || "").trim();

export const BROWSERLESS_SETUP_HINT =
  "Set BROWSERLESS_TOKEN first: copy tests/.env.example to tests/.env, put your " +
  "token after BROWSERLESS_TOKEN=, then run with node --env-file=.env or export " +
  "the variable in your shell. Get a token from https://browserless.io/account/";

/* Why the remote browser cannot be used, or an empty string when it can. */
export function browserlessSkipReason() {
  if (!BROWSERLESS_TOKEN) {
    return "Set BROWSERLESS_TOKEN to run this on a Browserless browser (see tests/.env.example).";
  }
  return "";
}

/* The WebSocket URL Browserless expects: regional host plus the token. */
export function browserlessEndpoint(token = BROWSERLESS_TOKEN) {
  if (!token) throw new Error(BROWSERLESS_SETUP_HINT);
  const host = (process.env.BROWSERLESS_ENDPOINT || DEFAULT_ENDPOINT).replace(/\/+$/, "");
  return host + "?token=" + encodeURIComponent(token);
}

/* Connect over CDP, the way the Browserless docs recommend: the Playwright
   client version does not have to match the server's. */
export async function connectBrowserless(token = BROWSERLESS_TOKEN) {
  return chromium.connectOverCDP(browserlessEndpoint(token), { timeout: 60_000 });
}

/* connectOverCDP takes no launch options, so use the context the session comes
   with and open a page in it. */
export async function newBrowserlessPage(browser) {
  const context = browser.contexts()[0] || (await browser.newContext());
  return context.newPage();
}