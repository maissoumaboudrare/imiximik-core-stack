# Working on IMIXIMIK Core Stack

Read the README and the relevant boundary in docs/threat-model.md before editing. For an existing product, record its actual host, language, framework, identity and persistence decisions first. Use the checklist with that architecture. Changing these decisions requires a product-specific reason and approval. The VPS recipe is an example. PostgreSQL and each integration are optional when the product has no corresponding requirement.

Keep credentials server-side. Verify identity and authorization at protected entry points. Use a least-privilege application role and parameterized SQL. Scope new database functions explicitly, including their grants, search paths and output. Applied migrations are append-only.

Before an infrastructure change, verify the HTTPS edge, network isolation, ownership, off-host backups, restore drill and update/rollback path. Use synthetic data for tests. Deploying or changing a real environment requires authorization.

For public pages, follow docs/seo.md and run the SEO checks before deployment.

Run the relevant checks in the README and report gaps. Update the threat model whenever a trust boundary changes.
