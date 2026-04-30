import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: 1,

  reporter: "html",
});
