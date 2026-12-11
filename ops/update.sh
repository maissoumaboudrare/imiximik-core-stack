#!/usr/bin/env bash
set -euo pipefail

# The operator or a trusted release pipeline writes the exact reviewed commit.
read -r target < "${APP_RELEASE_FILE:-/etc/imiximik/approved-release}"
[[ "$target" =~ ^[0-9a-f]{40}$ ]]
git fetch origin main
git merge-base --is-ancestor "$target" origin/main
previous=$(git rev-parse HEAD)
if [[ "$previous" == "$target" ]]; then exit 0; fi
git merge-base --is-ancestor "$previous" "$target"
test -z "$(git status --porcelain --untracked-files=no)"

export APP_RELEASE=$previous
running=$(docker compose ps -q app)
test -n "$running"
docker image tag "$(docker inspect --format '{{.Image}}' "$running")" "imiximik-app:$previous"
./ops/backup.sh
git checkout --detach "$target"
export APP_RELEASE=$target
if docker compose build --pull app &&
   docker compose pull db setup proxy &&

   docker compose up -d --wait db &&
   docker compose run --rm --no-deps setup &&
   docker compose up -d --wait --no-deps app &&
   docker compose up -d --wait --no-deps proxy; then
  exit 0
fi
git checkout --detach "$previous"
export APP_RELEASE=$previous
docker compose up -d --wait --no-deps --no-build app
docker compose up -d --wait --no-deps proxy
echo "Update failed. Previous application restarted; database migrations were preserved." >&2
exit 1
