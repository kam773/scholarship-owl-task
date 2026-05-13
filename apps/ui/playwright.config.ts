import { defineConfig, devices } from '@playwright/test'

/**
 * Run `pnpm dev` from the repo root before running tests, or let Playwright
 * start the servers automatically (slower on cold start).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false, // tests share the SQLite DB — run serially to avoid conflicts
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'pnpm --filter @repo/api dev',
      url: 'http://localhost:3100/api/programs',
      reuseExistingServer: true,
      cwd: '../..',
      timeout: 30_000,
    },
    {
      command: 'pnpm --filter @repo/ui dev',
      url: 'http://localhost:3000',
      reuseExistingServer: true,
      cwd: '../..',
      timeout: 60_000,
    },
  ],
})
