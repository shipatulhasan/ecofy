import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks (`pnpm test:e2e`). Runs against `pnpm dev` (reused when one is
 * already on :3000). Needs a seeded DB (`pnpm db:seed`) and, once,
 * `pnpm exec playwright install chromium`.
 *
 * Projects follow the responsive layers (CLAUDE.md): mobile 375, tablet 768, and
 * laptop 1024 to prove the app shell never leaks up.
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    {
      name: "mobile-375",
      use: { ...devices["iPhone 13"], browserName: "chromium", viewport: { width: 375, height: 812 } },
    },
    {
      name: "tablet-768",
      use: { browserName: "chromium", viewport: { width: 768, height: 1024 }, hasTouch: true },
    },
    {
      name: "laptop-1024",
      use: { browserName: "chromium", viewport: { width: 1024, height: 800 } },
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
