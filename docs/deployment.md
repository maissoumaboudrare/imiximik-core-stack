# Deploy on a Linux VPS

The reference profile uses Docker Compose, Caddy and PostgreSQL 17. Docker and the database use separate project networks. PostgreSQL has no published port. The application is unprivileged and only Caddy publishes ports 80 and 443. Use a dedicated machine or VM for workloads requiring stronger isolation.

## Local development

Run PostgreSQL 17 with a throwaway database. Follow the owner provisioning commands in [Contributing](../CONTRIBUTING.md). Set `DATABASE_URL` in `.env.local` using the `imiximik_app` role, then set `APP_ORIGIN=http://localhost:3000`. Add a random `OTP_SECRET` (at least 32 characters), `SMTP_FROM` and an `SMTP_URL` for a loopback mail catcher. Then run `npm run dev`.

The application can also run via `npm ci --ignore-scripts && npm run build && npm start`. Choose `HOSTNAME` and `PORT` to fit the environment.

## First VPS installation

1. Use a supported Linux distribution and enable automatic OS security patches, for example unattended-upgrades on Debian or Ubuntu. Set a reboot window and monitor pending updates. Protect SSH with keys, restrict SSH access to your administrative network where possible, and disable password and direct root login after verifying the alternative access.
2. Install Docker Engine and its Compose plugin, Git and Restic. Restrict the host/cloud firewall to HTTPS/HTTP and your administrative SSH access. Treat membership of the Docker group as host administrator access. Use a dedicated deployment account with access to this checkout and Docker.
3. Put the reviewed checkout in `/srv/imiximik`. Point the DNS record to the server. Copy `.env.example` to `.env` and restrict it to the deployment account. Set `APP_ORIGIN` to the canonical HTTPS origin, independent passwords for owner and runtime roles, and a random OTP secret. For email use authenticated SMTP with TLS. Add credentials only for modules the product uses.
4. Run `docker compose up -d --build --wait`. Compose waits for PostgreSQL, applies migrations and checks application/database readiness. Caddy obtains the HTTPS certificate when the public DNS and network allow it. Verify HTTPS, sign-in and logs before adding user data.
5. The application never grants itself administrative access. Through the owner connection, grant access with `insert into core.admins (actor) select id from core.users where email = 'admin@example.test';` using the intended address. Revoke it by deleting the corresponding membership row.

The owner password is used by database setup and recovery. The application receives only the runtime password. Compose isolates the database network per project. For several projects on one VPS, retain distinct Compose project names, volumes, database roles and secrets. Run one shared HTTPS reverse proxy with separate proxy-to-application networks, or give each project its own VPS. The supplied Compose file includes its own proxy and assumes exclusive use of host ports 80 and 443.

Stripe requires a test key, price and webhook signing secret. Preserve the request body and signature at the proxy. Enable live billing only for an authorized rollout. OpenAI generation requires its own credentials and may be billed. For production authentication, assess SMTP abuse controls and administrator MFA against the product’s needs.

## Encrypted backups outside the VPS

Create a Restic repository on a separate machine or storage service. For example, use a dedicated SFTP account on another machine you already control. Keep the repository password and recovery credentials in a separate password manager. Place operational variables in `/etc/imiximik/ops.env` with restricted access.

```sh
RESTIC_REPOSITORY=sftp:backup-host:/backups/imiximik
RESTIC_PASSWORD_FILE=/etc/imiximik/restic-password
APP_RELEASE_FILE=/etc/imiximik/approved-release
```

Initialize it once with `restic init` using that environment, then test `ops/backup.sh` and `ops/restore-check.sh`. The latter restores a real dump into a disposable PostgreSQL container without networking and checks its schema, privileges and readable account data. Check Restic storage usage and set retention to suit your recovery window. Run retention and pruning with separately authorized credentials if your remote backend supports append-only access.

## Schedule and recover

Copy the supplied service and timer units from `ops/systemd/` into `/etc/systemd/system/`, adjust the working directory and user, run `systemctl daemon-reload`, then enable the three `imiximik-*.timer` units. Times use the host timezone. Jobs serialize using a shared lock. Daily snapshots run at 02:15, restore drills run weekly, and the weekday updater looks for a reviewed commit in the approval file. Inspect failures with `systemctl --failed` and forward monitoring to a system outside the VPS. For security patches to base images, review and approve a release containing the image update, then allow the maintenance window to apply it.

For total VPS loss, provision a fresh machine, check out the matching release and recover the protected configuration and Restic key. Start only the fresh database with `docker compose up -d --wait db`. Run `ops/restore-new.sh SNAPSHOT_ID` with the Restic environment. It creates the runtime role, checks for an empty application database and restores the snapshot in one transaction. Run `docker compose up -d --build --wait` to apply any pending migrations and start the application and proxy. Verify account and payment state before switching DNS. Save configuration, application assets outside PostgreSQL, repository credentials and DNS access separately. A daily successful snapshot leaves up to roughly a day of database changes at risk. This single-VPS profile requires a manual failover.

- [Docker Compose production guidance](https://docs.docker.com/compose/how-tos/production/)
- [Automatic HTTPS in Caddy](https://caddyserver.com/docs/automatic-https)
- [PostgreSQL logical backups](https://www.postgresql.org/docs/17/app-pgdump.html)
- [Restic documentation](https://restic.readthedocs.io/en/stable/)
