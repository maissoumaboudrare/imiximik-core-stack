# Contributing

Open a focused pull request with the changed behavior, security boundary, rollback considerations and evidence from tests. Use synthetic fixtures. For reports involving confidential findings, follow [SECURITY.md](SECURITY.md).

Run the commands in [README.md](README.md) and add a regression check when changing authorization, consent, billing or quotas.

For isolated PostgreSQL verification without Supabase, start a disposable PostgreSQL 17 database as a local superuser. Apply only there:

```sh
psql -v ON_ERROR_STOP=1 -f tests/postgres-fixture.sql \
  -f supabase/migrations/20261210000000_core.sql -f supabase/tests/security.sql
```

The fixture supplies minimal Supabase roles and a synthetic identity function. CI's database job covers the SQL suite on a local Supabase stack.
