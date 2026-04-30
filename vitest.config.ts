import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom", // This adds localStorage and other browser APIs
    include: ["tests/**/*.{test,spec}.{js,ts,jsx,tsx}"],
    setupFiles: "./vitest.setup.ts",
  },
});
