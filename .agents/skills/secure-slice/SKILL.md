---
name: secure-slice
description: Implement or modify an IMIXIMIK feature that changes access, consent, billing, quotas, or retention.
---

Trace one product behavior from HTTP entry point through database privileges. Write a failing assertion for a denied case and one for the permitted case. Check missing identity, role changes and duplicate requests where applicable. Make the smallest change that passes both assertions and run the checks through public entry points. Record the affected trust boundary in docs/threat-model.md and report gaps in verification.
