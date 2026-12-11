#!/usr/bin/env bash
set -euo pipefail

case "${RESTIC_REPOSITORY:-}" in
  sftp:*|s3:*|b2:*|rest:*|rclone:*) ;;
  *) echo "Use a restic repository hosted outside this VPS." >&2; exit 2 ;;
esac
: "${RESTIC_PASSWORD_FILE:?Set RESTIC_PASSWORD_FILE to a protected file}"

umask 077
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
docker compose exec -T db pg_dump -U postgres -d imiximik -Fc > "$scratch/imiximik.dump"
test -s "$scratch/imiximik.dump"
(
  cd "$scratch"
  restic backup --tag imiximik-postgres imiximik.dump
)
