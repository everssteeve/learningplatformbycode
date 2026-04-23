import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  globalSetup: "./src/__tests__/e2e/global-setup.ts",
  testDir: "./src/__tests__/e2e",
  timeout: 180000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3002",
    trace: "on-first-retry",
    actionTimeout: 30000,
    navigationTimeout: 60000,
  },
  projects: [
    {
      name: "msedge",
      use: {
        ...devices["Desktop Edge"],
        channel: "msedge",
        launchOptions: {
          args: ["--disable-features=GwpAsanEnabled", "--disable-dev-shm-usage"],
        },
      },
    },
  ],
  webServer: {
    command: "cmd /C \"set NODE_OPTIONS=--max-old-space-size=4096 && npm run dev -- -p 3002\"",
    url: "http://localhost:3002",
    reuseExistingServer: !process.env.CI,
    timeout: 180000,
  },
})
