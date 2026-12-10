---
name: provider-boundary
description: Introduce or replace an IMIXIMIK dependency on an identity, email, billing, AI, database, or hosting provider.
---

Define the data the caller needs and the failure modes it handles. Place provider credentials and calls in a server module. Specify timeouts, retry ownership, payment replay behavior or quota consumption as relevant. Keep test inputs synthetic. Document configuration for the existing runtime and one portable alternative. Exercise the boundary without live traffic before asking to change a hosted environment.
