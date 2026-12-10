# Working on IMIXIMIK Core Stack

Read the README and the relevant boundary in docs/threat-model.md before editing. Use the local skills under .agents/skills when changing an authorization or provider boundary.

Keep credentials in server-only modules. Verify identity and authorization at every protected entry point. User-scoped SQL uses session credentials. Give new functions explicit grants, schema-qualified references and a bounded response. Make SQL migrations append-only after publication.

Use test fixtures and local providers. Keep external services unconfigured by default and ask for explicit permission before creating paid resources, deploying or enabling live billing. Keep personal data and actual keys out of code, tests, CI logs and sample artifacts.

Run the relevant checks in the README, include failed and unexecuted tests in the handoff, and update the threat model whenever a trust boundary changes.
