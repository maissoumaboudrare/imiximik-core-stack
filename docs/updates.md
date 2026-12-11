# Updating derived products

For an existing product, apply the checklist with its existing stack. For a product based on this template, record its upstream starter commit and review subsequent changes in a product branch. Port or cherry-pick only relevant commits. Preserve provider credentials, product policy and migration history. Run product regressions and keep migration changes compatible with the previous application image.

The VPS update job fetches the configured origin's protected `main` and automatically deploys the exact reviewed descendant commit in `/etc/imiximik/approved-release`. Write this file only after CI passes. A protected release pipeline may update the file. Restrict its permissions to your authorized release process and provide a read-only Git deploy key if the product is private.

Each update takes an off-host backup before touching the deployment. Then it builds the new image, applies pending migrations and waits for readiness. When a step fails, the previous app image is restarted. Applied migrations stay in place, so changes need to support both application versions. Treat database major-version upgrades, destructive migrations and incompatible schema changes as planned maintenance. Dependabot opens dependency and GitHub Actions updates for review. The operating system's own security updates run separately.

## Moving from the 0.1 reference application

The 0.2 reference begins a native PostgreSQL schema. Any product using the previous identity and RPC implementation needs a planned export and import for users, settings and payment entitlements. User IDs must be mapped consistently and sessions reissued. Test the data transfer against a disposable database before a cutover. The updater does not perform that migration or overwrite the old system.
