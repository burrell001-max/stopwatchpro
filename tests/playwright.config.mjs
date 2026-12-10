/* Browser checks for the live site.
     npx playwright test
     npx playwright test --project=browserless
   These run in a Browserless managed browser, so no local browser binaries are
   needed: the browser is remote and only the token is local. Without
   BROWSERLESS_TOKEN the checks skip. See the README for the setup. */

import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.mjs",
  timeout: 120_000,
  expect: { timeout: 30_000 },
  reporter: [["list"]],
  use: { trace: "retain-on-failure" },
  projects: [{ name: "browserless", use: { browserName: "chromium" } }]
});