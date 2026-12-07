import { defineConfig } from "@playwright/test";

const appUrl = "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: appUrl },
  webServer: {
    command: "npm run dev",
    url: appUrl,
    reuseExistingServer: true,
  },
});
