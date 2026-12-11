# Contributing

Open a focused pull request with changed behavior, security boundary, rollback considerations and test evidence. Use synthetic fixtures. For confidential findings follow [SECURITY.md](SECURITY.md).

Run the checks in [README.md](README.md). For native database tests on a disposable database, set the owner connection through the normal PostgreSQL environment variables and a temporary `DB_APP_PASSWORD`, then run:

```sh
psql -X -v ON_ERROR_STOP=1 -f db/roles.sql
psql -X -v ON_ERROR_STOP=1 --single-transaction -f db/migrate.sql
npm run test:db
```

The migration runner tracks applied versions. Append migrations and their runner entries. Verify both a clean install and a compatible upgrade. The database test writes fixtures and rolls them back.
