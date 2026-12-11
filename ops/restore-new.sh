#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 1 || -z "$1" ]]; then
  echo "Pass the explicit Restic snapshot identifier to restore into an empty installation." >&2
  exit 2
fi
if [[ -n "$(docker compose ps -q app)" ]]; then
  echo "Stop the application before restoring." >&2
  exit 2
fi

umask 077
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
restic dump "$1" /imiximik.dump > "$scratch/imiximik.dump"

docker compose run --rm --no-deps --entrypoint psql setup -X -v ON_ERROR_STOP=1 -f /repo/db/roles.sql
if [[ "$(docker compose exec -T db psql -X -At -U postgres -d imiximik   -c "select count(*) from pg_namespace where nspname not in ('information_schema', 'public') and nspname not like 'pg_%'")" != 0 ]]; then
  echo "Database already contains an application schema. Use a fresh PostgreSQL volume." >&2
  exit 2
fi
docker compose exec -T db pg_restore -U postgres --single-transaction --exit-on-error -d imiximik < "$scratch/imiximik.dump"
