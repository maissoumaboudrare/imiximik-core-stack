# Threat model

Assets include sessions, permissions, payment entitlements, consent, credentials, backups and paid AI capacity. Browser traffic, webhook inputs and AI output cross trust boundaries.

| Boundary | Active controls | Product responsibilities |
| --- | --- | --- |
| Internet to VPS | Caddy terminates HTTPS. Only its HTTP/HTTPS ports are published by the recipe. PostgreSQL is on an internal Docker network. | Restrict SSH and Docker access, patch the host and images, and isolate unrelated or high-risk workloads on separate machines. |
| Browser to application | Same-origin mutations, bounded inputs, frame and MIME protections, HTTP-only SameSite cookies, HTTPS secure cookies and no-store API responses. | Add a product-specific CSP and edge abuse controls appropriate to expected traffic. |
| Identity and database | Hashed session tokens, keyed OTP digests, code expiry and attempt/cooldown limits, restrictive database role, explicit function grants, parameterized SQL and private deny-by-default RLS tables. The backend runtime role can call trusted write functions. | Restrict the role credential to the trusted process. Add administrator MFA, distributed abuse protection and scheduled retention/revocation for the product. |
| Stripe | Verify timestamp and raw-body signature. Scope metadata, paid state, mode and unique ids gate entitlement. | Give each product isolated credentials and scope. Reconcile refunds, disputes and cancellations if relevant. |
| AI | Authenticated bounded prompt, capped output, protected quotas, timeout and no tool access. | Keep user data out of prompts unless authorized. Set provider spend controls before enabling credentials. |
| Analytics | Explicit consent, UTC-day aggregate and no individual visit history. | Define retention. Treat the counter as an estimate rather than a billing signal. |
| Source and recovery | Lockfile, pinned CI actions, audit, Gitleaks and CodeQL. Off-host encrypted snapshots and isolated restore drills. Deployment is gated by a reviewed commit and readiness checks. | Protect the approval file and backup credentials, test recovery from a new machine and monitor job failures off-host. |

Verify each deployed product against the [OWASP ASVS](https://asvs.owasp.org/), [Next.js data security](https://nextjs.org/docs/app/guides/data-security), [Stripe webhooks](https://docs.stripe.com/webhooks) and [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use).
