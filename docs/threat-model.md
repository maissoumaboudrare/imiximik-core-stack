# Threat model

Assets include sessions, permissions, payment entitlements, consent, provider credentials and paid AI capacity. The browser, request inputs and third-party text are untrusted. Next.js executes requests using authenticated user identity or a narrowly scoped service path. Provider callbacks cross a separate signature boundary.

| Boundary | Controls and evidence | Remaining work for a product |
| --- | --- | --- |
| Browser → app | Configured same-origin check on mutations, bounded inputs, no-store API responses, HTTP-only SameSite cookies and frame protection. Playwright checks rejection and keyboard navigation. | Deploy behind HTTPS, add a script CSP appropriate for the app, HSTS at the edge, a conditional auth abuse policy and operational telemetry. |
| Identity → DB | Supabase server verification, admin membership in SQL, private schema and enabled RLS with deny-by-default table access, explicit audited RPC grants. Tests cover anonymous, member and admin roles. | Require administrator MFA and design tenant isolation before adding tenant-owned data. Remove stale quota buckets through a maintenance job. |
| Stripe → app | Stripe SDK checks timestamp and signature against raw body. Scope metadata, paid state, mode and transactional unique IDs gate entitlement. Duplicate delivery is tested in SQL. | Use an isolated Stripe context and distinct scope for each product. Reconcile refunds, disputes and deleted accounts if your product relies on persistent entitlement. |
| App → AI | Signed-in user, bounded JSON, atomic UTC quota of 10 requests per account and 100 globally, capped output, timeout and no tool or application context access. Prompts are sent only on explicit API submission. | Configure provider-side spend controls and a privacy policy. Treat output as plain text. Assess model-dependent cost and retention before enabling. |
| Browser → analytics | Consent defaults off. Recording and opt-out serialize on the preference row. Event data consists of a UTC-day aggregate without a user-level event trail. | A consented user can inflate counters. Do not use the aggregate for billing or abuse decisions. Define retention for the aggregate and identity preferences. |
| Source → build | Exact top-level versions, npm lockfile, actions pinned to full SHAs, restricted workflow permissions, Gitleaks, npm audit and CodeQL. | Treat GitHub advisories and scans as inputs to regular patch reviews and decide branch protection and required checks for each downstream project. |

The controls were selected using the official references below. ASVS 5.0 is a requirements baseline. Complete a product-specific verification against its applicable requirements before relying on any assurance level.

- [OWASP ASVS](https://asvs.owasp.org/)
- [Next.js data security and server-only modules](https://nextjs.org/docs/app/guides/data-security)
- [Supabase RLS and privileged keys](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Stripe signature verification, retries and duplicate delivery](https://docs.stripe.com/webhooks)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
