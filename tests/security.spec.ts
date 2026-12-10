import Stripe from "stripe";
import { expect, test } from "@playwright/test";

test("the public page has a working keyboard skip link and defensive headers", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "IMIXIMIK Core Stack" })).toBeVisible();
});

test("missing and foreign origins fail before provider calls", async ({ request }) => {
  for (const path of ["/login", "/auth/confirm", "/auth/logout", "/api/checkout", "/api/ai", "/api/analytics"]) {
    expect((await request.post(path)).status()).toBe(403);
    expect((await request.post(path, { headers: { origin: "https://foreign.example" } })).status()).toBe(403);
  }
  expect((await request.get("/admin")).status()).toBe(503);
});

test("Stripe rejects unsigned and invalidly signed payloads", async ({ request }) => {
  expect((await request.post("/api/stripe", { data: "{}" })).status()).toBe(400);
  expect((await request.post("/api/stripe", {
    data: "{}", headers: { "stripe-signature": "invalid" },
  })).status()).toBe(400);
});

test("Stripe accepts verified events outside the payment scope without a database", async ({ request }) => {
  const payload = JSON.stringify({ type: "checkout.session.completed", livemode: false, data: {
    object: { metadata: { application: "another-product" }, mode: "payment", payment_status: "paid" },
  } });
  const sign = (timestamp: number) => Stripe.webhooks.generateTestHeaderString({
    payload, secret: "fixture_only", timestamp,
  });
  const now = Math.floor(Date.now() / 1000);
  expect((await request.post("/api/stripe", {
    data: payload, headers: { "stripe-signature": sign(now) },
  })).status()).toBe(204);
  expect((await request.post("/api/stripe", {
    data: payload, headers: { "stripe-signature": sign(now - 600) },
  })).status()).toBe(400);
});
