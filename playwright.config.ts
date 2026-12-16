import { defineConfig } from "@playwright/test";

const port = process.env.TEST_PORT ?? "33020";
const origin = `http://127.0.0.1:${port}`;
const publicMode = process.env.SEO_TEST_PUBLIC !== "false";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL: origin, channel: process.env.BROWSER_CHANNEL },
  webServer: {
    command: "npm run start",
    url: origin,
    env: {
      PORT: port, HOSTNAME: "127.0.0.1", APP_ORIGIN: origin, DATABASE_URL: "", PGPASSWORD: "",
      STRIPE_WEBHOOK_SECRET: "fixture_only",
      SEO_INDEXING: String(publicMode), SEO_ORIGIN: publicMode ? "https://imiximik.example.test" : "",
    },
  },
});
