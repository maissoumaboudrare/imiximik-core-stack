# IMIXIMIK Core Stack

An MIT-licensed SaaS starter for IMIXIMIK products. Next.js and TypeScript provide the application, PostgreSQL and Supabase provide the data and identity layers, and Vercel is the default hosting target.

[Français](README.fr.md) · [Codex setup prompt](docs/codex-setup.md) · [Threat model](docs/threat-model.md) · [Deployment](docs/deployment.md)

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/maissoumaboudrare/imiximik-core-stack.git
cd imiximik-core-stack
npm ci --ignore-scripts
cp .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). The welcome page runs without provider credentials. Follow [local Supabase setup](docs/deployment.md#local-supabase) to try sign-in emails, user status, administration and consent.

| Module | Entry point |
| --- | --- |
| UI tokens, forms and focus styles | `app/style.css`, `app/page.tsx` |
| Email codes and session cookies | `app/login`, `app/auth`, `lib/supabase.ts` |
| Account status and admin RBAC | `/account`, `/admin`, SQL RPCs |
| Analytics | `/api/analytics`, authenticated opt-in and explicit visit recording |
| Checkout and payment | `/api/checkout`, `/api/stripe`, one-time payment entitlement |
| AI text generation | `POST /api/ai`, JSON `{"prompt":"…"}`, authenticated session and quotas |

```sh
npm test
npm run typecheck
npm run build
npx --no-install playwright install chromium
npm run test:e2e
```

Run SQL tests against a freshly migrated **local** Supabase database with `PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGDATABASE=postgres npm run test:db`. Use the local password reported by the CLI. See [Contributing](CONTRIBUTING.md) for the isolated PostgreSQL fixture.

## Start a product

Create a separate GitHub repository from this template or clone into a new workspace and point it at its own empty repository. Record the upstream commit and give the product independent provider environments and Stripe metadata scope. See [updating derived products](docs/updates.md), [roadmap](docs/roadmap.md) and [attribution](docs/attribution.md).

Use the [Portfolio Ready V1.0 checklist](docs/portfolio-ready.md) when planning the product and reviewing it for the portfolio. It complements the technical baseline.
