#!/bin/sh
set -eu
cd /repo
test -n "${DB_APP_PASSWORD:-}"
psql -X -v ON_ERROR_STOP=1 -f db/roles.sql
psql -X -v ON_ERROR_STOP=1 --single-transaction -f db/migrate.sql
