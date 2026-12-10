import { defineConfig } from "@playwright/test";

const origin = "http://localhost:3000";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL: origin, channel: process.env.BROWSER_CHANNEL },
  webServer: {
    command: "npm run start",
    url: origin,
    env: { HOSTNAME: "127.0.0.1", APP_ORIGIN: origin, SUPABASE_URL: "", STRIPE_WEBHOOK_SECRET: "fixture_only" },
  },
});
