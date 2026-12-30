import { defineConfig } from "@playwright/test";
const baseURL = process.env.DAYMIND_URL || "http://127.0.0.1:4179";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 35000,
  expect: { timeout: 5500 },
  workers: 2,
  use: {
    baseURL,
    channel: process.env.DAYMIND_BROWSER ? undefined : "chrome",
    launchOptions: { executablePath: process.env.DAYMIND_BROWSER },
    viewport: { width: 390, height: 844 },
    actionTimeout: 6000,
    screenshot: "only-on-failure",
  },
  webServer: process.env.DAYMIND_URL
    ? undefined
    : {
        command: "node scripts/serve.mjs",
        url: baseURL,
        reuseExistingServer: true,
      },
});
