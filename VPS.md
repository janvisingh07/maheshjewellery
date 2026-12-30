# Mahesh Jewellers VPS

Use a Linux server with Docker Compose v2 and OpenSSL. Point the shop hostname to the server and allow incoming TCP 80 and 443. Extract the zip in a dedicated directory and run these commands there. Use the hostname without https or a path.

```sh
read -rp "Shop hostname " domain
umask 077
test -e .env || (set -e; key=$(openssl rand -hex 32); printf 'DOMAIN=%s\nADMIN_KEY=%s\n' "$domain" "$key" > .env)
docker compose config --quiet && docker compose up -d --build
docker compose ps
curl -fsS "https://$domain/" -o /dev/null
```

Allow time for certificate issuance. Inspect docker compose logs proxy shop if needed. Keep .env private. Use its ADMIN_KEY at /admin. The new database starts in preview. Review catalogue, policies and stock before enabling orders. Configure proxy rate limits before public launch.

Run docker compose exec shop node backup.js then docker compose cp shop:/data/backups ./private-backups and store copies securely off server. Keep the directory name stable for volume reuse. Never use docker compose down -v unless deleting all shop data.
