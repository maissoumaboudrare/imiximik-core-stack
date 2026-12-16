import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const canonical = "https://imiximik.example.test/";
const publicMode = process.env.SEO_TEST_PUBLIC !== "false";

test("the public document, metadata and crawler files agree", async ({ request }) => {
  const page = await request.get("/", { headers: { "User-Agent": "SEO contract test" } });
  expect(page.status()).toBe(200);
  const html = await page.text();
  expect(html).toContain("<h1>IMIXIMIK Core Stack</h1>");
  const head = html.split("</head>")[0];
  expect(head).toContain('<meta name="description" content="A reusable foundation for IMIXIMIK products."');
  expect(head).toContain('<meta property="og:title" content="IMIXIMIK Core Stack"');
  if (publicMode) {
    expect(head).toContain('<link rel="canonical" href="' + canonical + '"');
    expect(head).toContain('<meta property="og:url" content="' + canonical + '"');
    expect(head).toContain('<meta property="og:image" content="' + canonical + 'social-card.png"');
    expect(head).toContain('name="robots" content="index, follow"');
    const json = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
    expect(JSON.parse(json ?? "null")).toMatchObject({
      "@context": "https://schema.org", "@type": "WebSite", url: canonical,
    });
  } else {
    expect(head).toContain('name="robots" content="noindex, nofollow"');
    expect(head).not.toContain('rel="canonical"');
    expect(html).not.toContain('type="application/ld+json"');
  }

  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const robotText = await robots.text();
  expect(robotText).toContain("User-Agent: *");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toContain("xml");
  const locations = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  if (publicMode) expect(robotText).toContain("Sitemap: " + canonical + "sitemap.xml");
  else expect(robotText).not.toContain("Sitemap:");
  expect(locations).toEqual(publicMode ? [canonical] : []);
});

test("private routes and retired URLs have the expected HTTP behavior", async ({ request }) => {
  for (const route of ["/account", "/admin", "/login", "/auth/confirm", "/api/health", "/private/missing"]) {
    const response = await request.get(route);
    expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    expect([401, 403, 404, 405, 503]).toContain(response.status());
  }
  const redirect = await request.get("/welcome", { maxRedirects: 0 });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe("/");
  const missing = await request.get("/missing-fixture");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
  const gone = await request.get("/legacy-welcome");
  expect(gone.status()).toBe(410);
  expect(await gone.text()).toContain("Page removed");
});

test("the social card is a correctly sized PNG", async ({ request }) => {
  const image = await request.get("/social-card.png");
  expect(image.ok()).toBeTruthy();
  expect(image.headers()["content-type"]).toContain("image/png");
  const bytes = await image.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
  expect(bytes.length).toBeLessThan(150_000);
});

test("the landing page delivers readable HTML without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 375, height: 812 } });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "IMIXIMIK Core Stack" })).toBeVisible();
  } finally {
    await context.close();
  }
});

test("the landing page passes axe and basic lab budgets", async ({ page }) => {
  await page.addInitScript(() => {
    let lcp = 0;
    let cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!shift.hadRecentInput) cls += shift.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
    Object.defineProperty(window, "readSeoLab", { value: () => ({ lcp, cls }) });
  });
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations).toEqual([]);
  const metrics = () => page.evaluate(() => (window as unknown as {
    readSeoLab: () => { lcp: number; cls: number };
  }).readSeoLab());
  await expect.poll(async () => (await metrics()).lcp).toBeGreaterThan(0);
  expect((await metrics()).lcp).toBeLessThanOrEqual(2500);
  expect((await metrics()).cls).toBeLessThanOrEqual(0.1);
});
