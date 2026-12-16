# IMIXIMIK Core Stack

An MIT-licensed SaaS starter and operating checklist. The runnable example uses Node.js, TypeScript, PostgreSQL, Drizzle and Zod. Docker Compose and Caddy provide the reference deployment on a Linux VPS.

[Français](README.fr.md) · [Codex setup prompt](docs/codex-setup.md) · [VPS deployment](docs/deployment.md) · [Threat model](docs/threat-model.md) · [Technical SEO](docs/seo.md)

## Run locally

Use Node.js 24 and npm.

```sh
npm ci --ignore-scripts
npm run dev
```

Open [localhost:3000](http://localhost:3000). The welcome page runs without a database. Configure PostgreSQL and SMTP to try email-code sign-in, account status, admin access and consent. Stripe and AI can be enabled per product. See [local setup and production configuration](docs/deployment.md).

| Module | Entry point |
| --- | --- |
| UI tokens, forms and focus styles | `app/style.css`, `app/page.tsx` |
| Email codes and session cookies | `app/login`, `app/auth`, `lib/auth.ts` |
| PostgreSQL and authorization | `lib/db.ts`, `db/migrations` |
| Account status and admin RBAC | `/account`, `/admin` |
| Analytics | `/api/analytics`, authenticated opt-in |
| Checkout and payment | `/api/checkout`, `/api/stripe` |
| AI text generation | `POST /api/ai`, authenticated session and quotas |
| VPS operations | `compose.yml`, `ops/` |

Run `npm test`, `npm run typecheck`, `npm run build` and `npm run test:e2e` after installing Chromium with `npx --no-install playwright install chromium`. CI starts the containers, checks database privileges, validates SMTP login and restores a test snapshot.

## Start a product

For an existing product, record its chosen runtime, framework, persistence and host before applying the checklist. For a new product, use this repository as a template if its example fits. TypeScript with Hono or Next.js, Python and Rust are all valid choices. An application without persistent data can omit the database and the modules that need it. Follow the [update procedure](docs/updates.md) and see the [roadmap](docs/roadmap.md) and [attribution](docs/attribution.md).

Use the [Portfolio Ready V1.0 checklist](docs/portfolio-ready.md) when planning the product and reviewing it for the portfolio. It complements the technical baseline.
