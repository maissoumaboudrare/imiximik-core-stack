#!/usr/bin/env bash
set -euo pipefail
umask 077

snapshot=${1:-latest}
scratch=$(mktemp -d)
container=""
cleanup() {
  if [[ -n "$container" ]]; then docker rm -fv "$container" >/dev/null; fi
  rm -rf -- "$scratch"
}
trap cleanup EXIT
restic dump --tag imiximik-postgres "$snapshot" /imiximik.dump > "$scratch/imiximik.dump"
container=$(docker run --detach --network none --env POSTGRES_HOST_AUTH_METHOD=trust "${POSTGRES_IMAGE:-postgres:17-bookworm}")
for attempt in {1..30}; do
  if docker exec "$container" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
  sleep 1
done
docker exec "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -c 'create role imiximik_app nologin'
docker exec "$container" createdb -U postgres restored
docker exec -i "$container" pg_restore -U postgres --exit-on-error -d restored < "$scratch/imiximik.dump"
docker exec "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -d restored <<'SQL'
set role imiximik_app;
select public.account_status();
select public.session_actor(null);
reset role;
select count(*) as readable_account_rows from core.users;
SQL
