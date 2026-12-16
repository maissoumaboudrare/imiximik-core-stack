# Technical SEO for public projects

Use these conventions for marketing sites, portfolios, blogs, landing pages and public SaaS pages. The contract is HTTP status, server-rendered HTML and sitemap XML. The reference implements it in Next.js. The same contract works with Hono, Python, Rust or a static site, on any host.

## Publication and confidentiality

| Content | HTTP and indexing behavior |
| --- | --- |
| Published, indexable page | Return `200` with useful HTML, a canonical URL, crawlable links and consistent metadata. Include the canonical URL in the sitemap. |
| Public page intentionally excluded | Return `200` with `noindex` in the HTML or `X-Robots-Tag`. Omit it from the sitemap. |
| Admin, dashboard, private and draft | Check identity, ownership and permissions on the server before reading or returning confidential data. Return `401`, `403` or `404` as appropriate. Mark the response `noindex, nofollow` and omit it from the sitemap. Use private/no-store caching for personalized responses. |
| Moved page | Use `301` or `308` pointing directly to the relevant replacement. Update internal links and the sitemap, and test for loops or chains. |
| Unknown URL or missing record | Return an actual `404` with a useful HTML page for browsers. |
| Permanently removed with no replacement | Return an actual `410` and remove internal links and the old sitemap entry. |

Authorize unpublished CMS previews against the server-side session and protect confidential media and downloads at their serving endpoint. Remove private fields before serializing HTML, JSON, metadata, structured data or client props. Public navigation and sitemap queries must select published records. Public CDN caches should never store authenticated responses. Keep `robots.txt` accessible and allow robots to fetch URLs whose `noindex`, `404` or `410` they need to see.

The example marks `/account`, `/admin`, `/api`, `/auth`, `/login` and `/private` and their descendants with HTTP `X-Robots-Tag`. Extend the route policy when adding private namespaces. `/welcome` demonstrates a permanent redirect. `/legacy-welcome` demonstrates a tombstone. Verify missing resources return the correct status before any streaming response begins.

## Canonical URLs and page metadata

Set `SEO_ORIGIN` to the canonical HTTPS origin and `SEO_INDEXING=true` on a public deployment. Indexing starts disabled. Private preview environments still need server-side access control where their content is confidential. The app builds absolute URLs from the configured origin. Align your proxy, internal links and sitemap to the same scheme, host and path. Send meaningful page title, description, canonical and Open Graph in the initial document head. Serve useful content in HTML with a clear primary heading even when JavaScript is disabled.

Use self-canonicals for distinct indexable pages. For alternate URLs with equivalent content, canonicalize to the preferred URL and exclude duplicates from the sitemap. Choose a real, accessible equivalent every time an editor overrides a canonical. `sitemap.xml` should list canonical, indexable `200` pages only. Fill `lastmod` when significant public content changed. Generate the list from publishing data and split large sitemaps into a sitemap index. Publish the absolute sitemap location in `robots.txt`.

## Editorial fields

Use `seoFields` and `publicPageSchema` in server-side input validation for a CMS or admin form. Keep field validation, authentication and authorization on the write path. Render from the validated persisted record. The example uses a checked-in publishing record in `lib/site-content.ts`.

| Field | Editorial rule |
| --- | --- |
| `title`, `description` | Required per page. Write concise text that describes its visible content. |
| `canonicalPath` | Optional override. A clean same-site public path. Keep the default self-canonical for unique pages. |
| `noindex`, `visibility` | A publication decision. Draft/private records are excluded even when the editor leaves `noindex` off. |
| `social.title`, `social.description`, `social.image` | Optional preview overrides. Publishing an image requires its public path, alternative text and intrinsic width and height. |
| `updatedAt`, `content` | Publication data and a validated content type. For a blog entry supply its author and publication date. |

Use JSON-LD matching what visitors can see. For example, use `WebSite` for the home page, `AboutPage` or `ProfilePage` for a portfolio, `BlogPosting` for an article, `WebPage` for a landing page, and `SoftwareApplication` where a SaaS page describes the application. Escape serialized data before placing it in an HTML script. Add more specific types and claims only when the page substantiates them. Structured data eligibility and search appearance depend on the search engine.

## Accessibility, images and Core Web Vitals

Use semantic headings, visible focus, keyboard navigation, named controls, sufficient contrast and useful alt text. Use empty alt text for decorative images. In addition to axe, check the page with keyboard navigation and a screen reader when changing page layouts or forms.

Serve compressed, responsive images using width and height and suitable `srcset`/`sizes`. Next.js projects can use `next/image` with narrow `remotePatterns` when external images are needed. Load below-the-fold images lazily. Prioritize a verified LCP image and reserve its layout space. Prefer a small initial JS bundle and defer expensive work outside the critical path. A separate public social image can have different dimensions from the page image. The example provides a 1200×630 PNG.

Field targets at the 75th percentile are **LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1**. Test representative templates on mobile, including real interactions and slow networks. The local browser checks use the landing page's lab LCP and a cumulative layout-shift budget as regression checks. Collect field metrics after publishing, where traffic and the applicable privacy rules allow. A local page-load test by itself does not measure representative INP or establish field performance.

## Gate deployment

Run `npm test && npm run build && npm run test:seo`, then `SEO_TEST_PUBLIC=false npm run test:seo` for preview mode. CI includes the same checks, plus database-backed denial of access to account and admin routes. Current tests validate initial HTML without JavaScript, metadata in the head, canonical and sitemap agreement, crawler directives, private response headers, status codes, the social image, axe and lab budgets. Extend coverage to representative page templates and use the checks as a release gate. After launch verify DNS/canonical consistency, live sitemap content and indexing via your search console.

- [Google Search technical SEO](https://developers.google.com/search/docs/fundamentals/get-started)
- [Google Search structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Core Web Vitals thresholds](https://web.dev/articles/vitals)
- [Next.js image component](https://nextjs.org/docs/app/api-reference/components/image)
