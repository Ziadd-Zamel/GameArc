# Deploying GameArc on Coolify

This guide puts GameArc on your Contabo VPS with Coolify. It covers the first deploy, DNS, every
setting, the first admin, backups, rollback and the checks to do afterwards.

Each step says where it happens:

| Label            | Where you do it                                                |
| ---------------- | -------------------------------------------------------------- |
| **[Windows]**    | PowerShell on your own PC                                      |
| **[VPS]**        | An SSH session on the server: `ssh root@<VPS_IP>` from Windows |
| **[Coolify]**    | The Coolify web panel, https://coolify.gamearck.com            |
| **[Cloudflare]** | dash.cloudflare.com → the `gamearck.com` zone                  |
| **[GitHub]**     | github.com → the GameArc repository                            |

> The repository is **public**. Never put a real key, password or `.env` file in it. Every secret lives
> only in Coolify's Environment Variables page.

---

## 1. What runs where

The repository has three apps:

- `backend/`: the API (Express + Prisma + PostgreSQL). Customers' payments, providers' webhooks and the
  dashboard all go through it.
- `frontend/`: the **admin dashboard** (Next.js). It is marked `noindex` on every page, and it calls
  the API from its own server, never from the browser.
- `frontend-store/`: the **customer store** (Next.js, Arabic and English). Only a placeholder home page
  for now. It is open to search engines: `robots.txt` allows them and points at `sitemap.xml`.

| Address                                     | What                                    | Container (service) | Port inside           |
| ------------------------------------------- | --------------------------------------- | ------------------- | --------------------- |
| `https://api.gamearck.com`                  | API, payment and provider webhooks      | `api`               | 3000                  |
| `https://admin.gamearck.com`                | Admin dashboard                         | `web`               | 3001                  |
| (private)                                   | PostgreSQL 17                           | `db`                | 5432, never published |
| (runs once per deploy)                      | Database migrations                     | `migrate`           | none                  |
| `https://images.gamearck.com` (your choice) | Uploaded images: a Cloudflare R2 bucket | not on the VPS      |                       |
| `https://gamearck.com`                      | Customer store (placeholder for now)    | `store`             | 3002                  |

The dashboard sits at the root of `admin.gamearck.com`: every page except the sign-in page needs an
admin session, and visitors who aren't signed in are sent to `https://admin.gamearck.com/ar/login`.

All of this is defined in `docker-compose.prod.yml` at the root of the repository. On every deploy:

1. `db` starts and waits until Postgres answers.
2. `migrate` runs `prisma migrate deploy`: it applies new migrations only. It never resets, drops or
   re-seeds the database. If it fails, the deploy stops and the API is **not** started.
3. `api` starts, then `web` once the API is healthy. `store` starts on its own (it doesn't call the API yet).

The API runs as one process. That one process runs the order fulfilment loop and the payment checks,
so they run once. On top of that, each fulfilment round holds a database lock, so even two API
containers on the same database never work on orders at the same time. Payment webhooks and status
checks are safe to repeat: an order moves to "paid" once, whatever Cashly sends twice.

---

## 2. Before you start

You need:

- The VPS IP address (Contabo panel).
- A Cloudflare R2 bucket for images, with a public custom domain, and an R2 API token with
  "Object Read & Write" on that bucket only. See section 4.3.
- An SMTP account for password-reset emails (any provider; the API refuses to start without `SMTP_HOST`).
- Node.js on your PC, only to generate secrets (section 5.1).

---

## 3. Cloudflare DNS **[Cloudflare]**

Go to **DNS → Records → Add record** and add these. Leave every other record alone, in particular
**MX, SPF/DKIM/DMARC `TXT` records and anything about email**.

| Type | Name    | Content (IPv4) | Proxy status              | TTL  | For                          |
| ---- | ------- | -------------- | ------------------------- | ---- | ---------------------------- |
| A    | `api`   | `<VPS_IP>`     | **DNS only** (grey cloud) | Auto | the API                      |
| A    | `admin` | `<VPS_IP>`     | **DNS only** (grey cloud) | Auto | the dashboard                |
| A    | `@`     | `<VPS_IP>`     | **DNS only** (grey cloud) | Auto | the store, `gamearck.com`    |
| A    | `www`   | `<VPS_IP>`     | **DNS only** (grey cloud) | Auto | optional: `www.gamearck.com` |

If an `A` or `CNAME` record for `@` (the bare `gamearck.com`) already exists, for example a parking page,
**edit** that one instead of adding a second. Never touch the `MX` records: email keeps working, because it
does not use the `A` record.

Why "DNS only": the API counts exactly **one** proxy in front of it (Coolify's), which is how it sees
each visitor's real IP for rate limits. With Cloudflare's orange cloud there would be two proxies, and
every visitor would look like a Cloudflare server. Coolify gets the HTTPS certificates from Let's
Encrypt by itself.

Check from Windows that the names point at the VPS (it can take a few minutes):

**[Windows]**

```powershell
Resolve-DnsName api.gamearck.com
```

```powershell
Resolve-DnsName admin.gamearck.com
```

```powershell
Resolve-DnsName gamearck.com -Type A
```

All must show `<VPS_IP>`.

---

## 4. One-time setup

### 4.1 Connect GitHub to Coolify **[Coolify]** **[GitHub]**

1. **[Coolify]** Left menu → **Sources** → **+ Add** → **GitHub App**. Give it a name, e.g. `github`,
   and click **Continue**, then **Register Now**.
2. **[GitHub]** GitHub opens: create the app, then on **Install** choose **Only select repositories**
   → `GameArc` → **Install**. You return to Coolify.

This lets Coolify pull the code and redeploy when you push to `main`.

### 4.2 Create the project and the app **[Coolify]**

1. **Projects** → **+ Add** → Name: `GameArc` → **Continue**. Open the `production` environment.
2. **+ New** → **Private Repository (with GitHub App)** → pick the `github` source → repository `GameArc`.
3. Fill in:
   - **Branch**: `main`
   - **Build Pack**: `Docker Compose`
   - **Base Directory**: `/`
   - **Docker Compose Location**: `/docker-compose.prod.yml`
4. **Continue**. Coolify reads the file and lists the services `db`, `migrate`, `api`, `store`, `web`.

### 4.3 Images bucket (Cloudflare R2) **[Cloudflare]**

Skip if the bucket already exists.

1. **R2 Object Storage** → **Create bucket** → e.g. `gamearc-images`.
2. Bucket → **Settings** → **Custom Domains** → **Connect Domain** → `images.gamearck.com`.
   Cloudflare adds its DNS record itself.
3. **R2 Object Storage** → **Manage API tokens** → **Create API token** → permission
   **Object Read & Write**, limited to **this bucket only**. Copy the Access Key ID and Secret
   Access Key now (shown once). Your Account ID is on the R2 overview page.

---

## 5. Settings in Coolify

### 5.1 Generate the secrets **[Windows]**

Run each line once and copy its output into the matching variable. The values have no `$`, quotes or
spaces, so Coolify takes them as they are.

`POSTGRES_PASSWORD` (letters and digits only, it goes into a URL):

```powershell
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```

`JWT_ACCESS_SECRET` and, separately, `NEXTAUTH_SECRET` (run it twice, two different values):

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

`CODES_ENCRYPTION_KEY` (encrypts delivered gift-card codes):

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

`STORE_SERVER_KEY` (the store passes each shopper's IP on to the API with it, so rate limits count shoppers):

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

> **Keep `CODES_ENCRYPTION_KEY` and `POSTGRES_PASSWORD` in your password manager too.** Without that key,
> the gift-card codes in a database backup can never be read again. Never change it once orders exist.

### 5.2 Domains **[Coolify]**

App → **Configuration** → **General**. Each service has a **Domains** field:

| Service   | Domains                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------- |
| `api`     | `https://api.gamearck.com:3000`                                                                 |
| `web`     | `https://admin.gamearck.com:3001`                                                               |
| `store`   | `https://gamearck.com:3002` (add `,https://www.gamearck.com:3002` if you made the `www` record) |
| `db`      | leave empty                                                                                     |
| `migrate` | leave empty                                                                                     |

The `:3000` / `:3001` / `:3002` only tell Coolify's proxy which port inside the container to use; visitors still
use normal HTTPS. Click **Save**.

### 5.3 Environment variables **[Coolify]**

Set `NEXT_PUBLIC_STORE_URL` in each Coolify stack to its own storefront origin. Compose passes it to the store as `STORE_URL`. The store needs it at build time for robots and at runtime for canonical links. Rebuild after changing it.

App → **Environment Variables** → **Developer view** (the text box). Paste the template below, replace
every `<…>`, and click **Save All Environment Variables**. Leave the "Available during build" and
"Available in the container" ticks as they are.

Some values are read when an image is **built**, the rest when a container **runs**:

| When                           | Dashboard (`web`)                                           | Store (`store`)                       | API                |
| ------------------------------ | ----------------------------------------------------------- | ------------------------------------- | ------------------ |
| Build time (change = redeploy) | `API_URL` (fixed), `R2_PUBLIC_URL`, `NEXT_PUBLIC_STORE_URL` | `API_URL` (fixed), `R2_PUBLIC_URL`    | none               |
| Run time                       | `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `R2_PUBLIC_URL`          | `API_URL` (fixed), `STORE_SERVER_KEY` | every API variable |

No build value is secret, and the Dockerfiles declare no other build value, so no secret ends up inside an
image or in browser code. Only variables named `NEXT_PUBLIC_*` are put into browser code: the dashboard has
one (the store's address), the store has none. Backend secrets are given only to the `api` container, except `STORE_SERVER_KEY`, which the store needs too
(at run time, never in its image).

Copy-ready template (placeholders only):

```dotenv
# --- Database (only the API reaches it) ---
POSTGRES_PASSWORD=<hex from section 5.1>

# --- Addresses ---
PUBLIC_URL=https://api.gamearck.com
NEXTAUTH_URL=https://admin.gamearck.com
APP_URL=https://gamearck.com
NEXT_PUBLIC_STORE_URL=https://gamearck.com
CORS_ORIGIN=https://gamearck.com,https://www.gamearck.com

# --- Secrets ---
JWT_ACCESS_SECRET=<base64url from section 5.1>
NEXTAUTH_SECRET=<a different base64url from section 5.1>
CODES_ENCRYPTION_KEY=<32-byte base64url from section 5.1>
STORE_SERVER_KEY=<another base64url from section 5.1>

# --- Cloudflare R2 (images) ---
R2_ACCOUNT_ID=<R2 account id>
R2_ACCESS_KEY_ID=<R2 token access key id>
R2_SECRET_ACCESS_KEY=<R2 token secret>
R2_BUCKET=gamearc-images
R2_PUBLIC_URL=https://images.gamearck.com
# Empty in production. "dev" in the future development environment (section 11)
R2_KEY_PREFIX=

# --- Email (password resets) ---
SMTP_HOST=<smtp host>
SMTP_PORT=587
SMTP_USER=<smtp user>
SMTP_PASSWORD=<smtp password>
EMAIL_FROM=GameArc <no-reply@gamearck.com>

# --- SMS: off this phase ---
SMS_PROVIDER=off

# --- Payments (Cashly). Empty = online payment off. Live key only (sk_live_...) ---
CASHLY_SECRET_KEY=
CASHLY_WEBHOOK_SECRET=

# --- Providers. Empty = that provider is off ---
FOXRELOAD_API_KEY=
# Required with a FoxReload key. Production: false (real purchases). Development: true (mock orders only)
FOXRELOAD_TEST_MODE=false
GALAXYLINK_CLIENT_ID=
GALAXYLINK_API_KEY=
GAMESDROP_SHOP_TOKEN=
# Required with a GamesDrop token. Production: false (real purchases). Development: true (test offer 999 only)
GAMESDROP_TEST_MODE=false
FAZERCARDS_API_KEY=
FAZERCARDS_WEBHOOK_SECRET=
RESELLCODES_API_KEY=

# --- Background catalog sync, minutes. 0 = off (only "Sync now" in the dashboard) ---
PROVIDER_SYNC_INTERVAL_MINUTES=0
```

Every variable:

| Variable                                      | Required       | Value / where it comes from                     | Notes                                                                                                                |
| --------------------------------------------- | -------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_PASSWORD`                           | yes            | generated (5.1), hex                            | Letters and digits only                                                                                              |
| `PUBLIC_URL`                                  | yes            | `https://api.gamearck.com`                      | Builds webhook and image links                                                                                       |
| `NEXTAUTH_URL`                                | yes            | `https://admin.gamearck.com`                    | The dashboard's own address                                                                                          |
| `APP_URL`                                     | yes            | `https://gamearck.com`                          | Customer store (https required): links in emails, return page after paying                                           |
| `NEXT_PUBLIC_STORE_URL`                       | yes            | `https://gamearck.com`                          | Store links in the dashboard. Build time: redeploy after a change                                                    |
| `CORS_ORIGIN`                                 | yes            | `https://gamearck.com,https://www.gamearck.com` | Browser origins allowed to call the API. `*` is refused. The dashboard does not need to be listed                    |
| `JWT_ACCESS_SECRET`                           | yes            | generated (5.1)                                 | 43+ characters (256 bits), never the example. Changing it signs everyone out                                         |
| `NEXTAUTH_SECRET`                             | yes            | generated (5.1), different from the above       | Changing it signs everyone out                                                                                       |
| `CODES_ENCRYPTION_KEY`                        | yes            | generated (5.1)                                 | Never change it once orders exist; keep a copy off the server                                                        |
| `STORE_SERVER_KEY`                            | yes            | generated (5.1)                                 | Given to the API and the store. Without it every shopper shares the store's IP in the rate limits                    |
| `R2_ACCOUNT_ID`                               | yes            | R2 overview page                                |                                                                                                                      |
| `R2_ACCESS_KEY_ID`                            | yes            | R2 API token                                    |                                                                                                                      |
| `R2_SECRET_ACCESS_KEY`                        | yes            | R2 API token                                    |                                                                                                                      |
| `R2_BUCKET`                                   | yes            | bucket name                                     |                                                                                                                      |
| `R2_PUBLIC_URL`                               | yes            | bucket custom domain                            | Also the dashboard's and the store's image address (build time)                                                      |
| `R2_KEY_PREFIX`                               | no             | empty in production; `dev` for development      | A folder in the bucket: new uploads and deletes stay inside it; existing images keep showing (section 11)            |
| `SMTP_HOST`                                   | yes            | your SMTP provider                              | The API refuses to start without it                                                                                  |
| `SMTP_PORT`                                   | no             | default `587`                                   |                                                                                                                      |
| `SMTP_USER` / `SMTP_PASSWORD`                 | usually        | your SMTP provider                              |                                                                                                                      |
| `EMAIL_FROM`                                  | yes            | e.g. `GameArc <no-reply@gamearck.com>`          | The domain must be allowed by your SMTP provider                                                                     |
| `SMS_PROVIDER`                                | no             | `off`                                           | `log` is refused in production                                                                                       |
| `CASHLY_SECRET_KEY`                           | no             | Cashly dashboard, `sk_live_…`                   | A sandbox key `sk_test_…` is refused in production                                                                   |
| `CASHLY_WEBHOOK_SECRET`                       | with Cashly    | Cashly dashboard                                | Webhook URL to give Cashly: `https://api.gamearck.com/api/v1/payments/cashly/webhook`                                |
| `CASHLY_SANDBOX`                              | no             | empty in production; `true` for development     | `true` = sandbox key only (live refused). Each payment page sends its webhook to its own `PUBLIC_URL`                |
| `FOXRELOAD_API_KEY`                           | no             | provider panel                                  |                                                                                                                      |
| `FOXRELOAD_TEST_MODE`                         | with FoxReload | `false` in production; `true` for development   | `true` = mock orders only (`isMock`), real orders skip FoxReload. The API won't start without it when the key is set |
| `GALAXYLINK_CLIENT_ID` / `GALAXYLINK_API_KEY` | no             | provider panel                                  | No test mode: every order is real                                                                                    |
| `GAMESDROP_SHOP_TOKEN`                        | no             | provider panel                                  | Test orders: use offer 999 only                                                                                      |
| `GAMESDROP_TEST_MODE`                         | with GamesDrop | `false` in production; `true` for development   | `true` = orders buy test offer 999 only, real orders skip GamesDrop; sync stays real. Required when the token is set |
| `FAZERCARDS_API_KEY`                          | no             | provider panel                                  | No test mode: every order is real                                                                                    |
| `FAZERCARDS_WEBHOOK_SECRET`                   | no             | FazerCards → Settings → Webhook                 | Webhook URL: `https://api.gamearck.com/api/v1/webhooks/fazercards`                                                   |
| `RESELLCODES_API_KEY`                         | no             | ReSellCodes → API                               |                                                                                                                      |
| `PROVIDER_SYNC_INTERVAL_MINUTES`              | no             | default `0` (off)                               | e.g. `360` for every 6 h, once you want automatic syncs                                                              |
| `PROVIDER_LOOKUP_DAILY_LIMIT`                 | no             | default `3000`                                  | Player-ID checks per day, all customers                                                                              |
| `LOG_LEVEL`                                   | no             | default `info`                                  |                                                                                                                      |

Fixed in `docker-compose.prod.yml`, not to be set in Coolify: `NODE_ENV=production`, `PORT`,
`DATABASE_URL`, `TRUST_PROXY=1`, `STORE_TRUST_PROXY=1`, `CLUSTER_WORKERS=1`, `API_URL` (the dashboard and the store reach the API at
`http://api:3000/api/v1` inside the stack), `API_LOG=basic`.

**Leave Cashly and the provider keys empty for the first deploy.** Turn them on one at a time once the
dashboard works, and only when you mean to take real orders: the store is still a placeholder, so
Cashly's "return to store" page (`APP_URL`) has nowhere to land.

### 5.4 Preview deployments: keep them off **[Coolify]**

App → **Configuration** → **Preview Deployments**: leave it **disabled**.

What Coolify's documentation says, and why it matters here:

- Compose apps do support pull-request previews. Each preview runs as its own stack with its own
  (empty) database volume.
- Previews have their own "Preview Deployment Environment Variables", **but** a preview falls back to
  the production value for any key it has no preview value for. A preview would therefore get the live
  Cashly key and the providers' keys unless every one of them is overridden.
- The repository is public, and Coolify itself warns to treat preview code as untrusted.
- Previews also need a wildcard DNS record.

If you ever want previews: set access to **Repository members only**, add a wildcard `A` record, and add
a **preview** value for **every** secret in 5.3: all provider keys and both Cashly keys empty, and new
`JWT_ACCESS_SECRET`, `NEXTAUTH_SECRET`, `CODES_ENCRYPTION_KEY` and `POSTGRES_PASSWORD` values.
There is no staging environment; test risky changes locally with Docker first.

### 5.5 Deploy **[Coolify]**

Click **Deploy** (top right). Open **Logs** / the deployment log and watch for:

- `migrate`: `All migrations have been successfully applied.` (or `No pending migrations to apply.`)
- `api`: `Listening on http://localhost:3000 (production, …)` and `Order fulfilment started`
- No `Invalid environment variables`. If you see it, the next line names the variable to fix.

The first build takes several minutes. When it finishes, all four services show, with `migrate`
**exited (0)**: that is normal, it runs once per deploy.

---

## 6. The first admin

The development seed refuses to run in production, and there is no sign-up for staff. Create the
first admin from inside the API container. The password is typed at a hidden prompt: it never goes into
a file, an environment variable or the shell history.

**[Coolify]** App → **Terminal** → choose the **api** container → **Connect**, then run:

```sh
node dist/cli/create-admin.js
```

Answer the questions (password: at least 12 characters, use your password manager to generate it).
It refuses an email that already has an account, and changes nothing in that case.

Then open `https://admin.gamearck.com/` and sign in.

Use the same command later for any further admin. Remove an admin from the dashboard, not the database.

---

## 7. Post-deploy checklist

Run these from **[Windows]** (`curl.exe`, not PowerShell's `curl` alias).

1. API is up: shows `{"status":"ok"}` and nothing else.

   ```powershell
   curl.exe -s https://api.gamearck.com/health
   ```

2. API reaches the database: shows `"database":"up"`.

   ```powershell
   curl.exe -s https://api.gamearck.com/health/ready
   ```

3. API docs are off in production: shows `404`.

   ```powershell
   curl.exe -s -o NUL -w "%{http_code}" https://api.gamearck.com/docs
   ```

4. CORS refuses a foreign site: the output must have **no** `access-control-allow-origin` line.

   ```powershell
   curl.exe -s -D - -o NUL -H "Origin: https://evil.example" https://api.gamearck.com/health
   ```

5. Postgres is not reachable from the internet: must show `TcpTestSucceeded : False`.

   ```powershell
   Test-NetConnection <VPS_IP> -Port 5432
   ```

6. Dashboard: `https://admin.gamearck.com` redirects to the sign-in page, with a valid
   padlock. Sign in with the admin from section 6.
7. Upload an image in the dashboard (e.g. an avatar): its address must start with
   `https://images.gamearck.com/`.
8. Store: `https://gamearck.com` opens the placeholder home page in Arabic (`/en` in English), and
   search engines are let in: `https://gamearck.com/robots.txt` shows `Allow: /` and a `Sitemap:` line,
   and the headers this prints have no `x-robots-tag`:

   ```powershell
   curl.exe -s -D - -o NUL https://gamearck.com/ar
   ```

9. **[Coolify]** All services are running and healthy; `migrate` exited with code 0.
10. Run the backup once by hand (section 8) and see the file in the backups bucket.
11. Only when you turn payments/providers on: set the webhook URLs from section 5.3 in Cashly's and
    FazerCards' panels and use their "send test webhook" button; the dashboard's activity log shows it.

---

## 8. Database backups (off the server)

The database lives in a Docker volume on the VPS. If the VPS is lost, so is the volume, so copy a dump
off the server every night. This uses a **separate, private** R2 bucket.

### 8.1 Backups bucket **[Cloudflare]**

1. **R2** → **Create bucket** → `gamearc-db-backups`. Do **not** connect a public domain to it.
2. **Manage API tokens** → **Create API token** → **Object Read & Write**, only on `gamearc-db-backups`.
   Copy the keys. (Optional: bucket → **Settings** → **Object lifecycle rules** → delete objects after
   30 days.)

### 8.2 Find the database container **[Coolify]** **[VPS]**

In Coolify, the app's URL contains its ID (`…/application/<APP_ID>`). On the VPS:

```sh
docker ps --format '{{.Names}}' | grep '^db-'
```

The name looks like `db-<APP_ID>-…`. Use the one with your app's ID below.

### 8.3 Install rclone and the backup script **[VPS]**

```sh
apt update && apt install -y rclone
```

```sh
rclone config
```

In the questions: `n` (new remote) → name `r2backup` → storage `s3` → provider `Cloudflare` →
enter the access key ID and secret from 8.1 → endpoint `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`
→ accept the defaults for the rest → `q`. (Typing the keys in `rclone config`, not on the command line,
keeps them out of the shell history.)

Create the script:

```sh
nano /root/gamearc-backup.sh
```

Paste this, replacing `<DB_CONTAINER_NAME>` with the name from 8.2:

```sh
#!/usr/bin/env bash
# Nightly GameArc database backup: a pg_dump copied to the private R2 bucket. Read-only on the database.
set -euo pipefail
DB_CONTAINER="<DB_CONTAINER_NAME>"
DIR=/root/gamearc-backups
FILE="$DIR/gamearc-$(date -u +%Y%m%d-%H%M).dump"
mkdir -p "$DIR"
docker exec "$DB_CONTAINER" pg_dump -U gamearc -d gamearc --format=custom > "$FILE"
rclone copy "$FILE" r2backup:gamearc-db-backups/
# Keep the last 7 days on the VPS too (only files in this folder)
find "$DIR" -name 'gamearc-*.dump' -mtime +7 -delete
echo "Backup OK: $FILE"
```

```sh
chmod 700 /root/gamearc-backup.sh && /root/gamearc-backup.sh
```

It must end with `Backup OK`. Check the file is in the bucket:

```sh
rclone ls r2backup:gamearc-db-backups
```

Run it every night at 03:30 (server time):

```sh
crontab -e
```

Add this line, save and close:

```
30 3 * * * /root/gamearc-backup.sh >> /var/log/gamearc-backup.log 2>&1
```

If the database container is recreated with a new name (it keeps the same name on normal redeploys),
update `DB_CONTAINER` in the script.

### 8.4 Test a restore (do this once, it touches nothing live) **[VPS]**

This restores the newest dump into a **separate scratch database** and counts the orders.

```sh
LATEST=$(ls -t /root/gamearc-backups/gamearc-*.dump | head -1)
DB="<DB_CONTAINER_NAME>"
docker exec "$DB" createdb -U gamearc gamearc_restore_test
docker exec -i "$DB" pg_restore -U gamearc -d gamearc_restore_test --no-owner < "$LATEST"
docker exec "$DB" psql -U gamearc -d gamearc_restore_test -c 'SELECT count(*) FROM orders;'
docker exec "$DB" dropdb -U gamearc gamearc_restore_test
```

The last line removes only the scratch copy `gamearc_restore_test`.

### 8.5 Real restore (disaster only) **[VPS]** **[Coolify]**

This **replaces** the live data with the backup. Use it only when the live database is lost or broken.

1. Take a dump of the current state first, even if broken: `/root/gamearc-backup.sh`.
2. To restore an off-server copy, download it: `rclone copy r2backup:gamearc-db-backups/<FILE> /root/gamearc-backups/`.
3. Stop the API and dashboard so nothing writes meanwhile:
   `docker stop $(docker ps --format '{{.Names}}' | grep -E '^(api|web)-<APP_ID>')`
4. Restore:
   `docker exec -i <DB_CONTAINER_NAME> pg_restore -U gamearc -d gamearc --clean --if-exists --no-owner < /root/gamearc-backups/<FILE>`
5. **[Coolify]** **Restart** the app. Then run the checklist in section 7.

The restored gift-card codes can only be read with the same `CODES_ENCRYPTION_KEY`.

---

## 9. Updating and rolling back

**Update:** push to `main` **[GitHub]**. Coolify redeploys by itself (or click **Deploy**). Coolify
deploys only what is **committed and pushed**: uncommitted files on your PC are not deployed.

- If the **build** fails, nothing changes: the running version stays up.
- If a **migration** fails, the deploy fails and the API stays **stopped** (the dashboard shows errors)
  until you fix it: the old API has already been stopped by then, and the new one is never started on a
  half-migrated database. Read the `migrate` log, then push a fix or roll back (below). The data is not
  touched by a failed migration beyond what that migration itself did.

**Roll back the code** (a deploy broke something):

1. **[GitHub]** Revert the bad commit on `main` (the commit page → **Revert**, or a revert pull request),
   then merge it. Coolify deploys the previous code.
2. Faster, if listed: **[Coolify]** App → **Rollback** shows earlier images; pick the last good one →
   **Rollback**. Then still revert on GitHub, or the next push brings the bad code back.

**Migrations are forward-only.** Rolling back the code does not undo a migration. Most migrations only
add tables or columns, so the older code keeps working. Before deploying a migration that **drops or
renames** a column or table, run the backup script by hand; if that change must be undone, restore that
backup (8.5). Never run `prisma migrate reset`, `prisma db push` or the seed against production.

---

## 10. Things to know

- **Secrets:** change a secret in Coolify, then **Redeploy**. `JWT_ACCESS_SECRET` / `NEXTAUTH_SECRET`
  changes sign everyone out; never change `CODES_ENCRYPTION_KEY`.
- **Cloudflare orange cloud:** if you ever switch `api`/`admin` to "Proxied", set the SSL/TLS mode to
  **Full (strict)**, and the API must then count two proxies: change `TRUST_PROXY: 1` to `2` in
  `docker-compose.prod.yml` and allow ports 80/443 on the VPS from Cloudflare's IP ranges only. Until then,
  keep "DNS only".
- **Ports:** only 22, 80 and 443 need to be open. Nothing in this stack publishes a port of its own.
- **Logs:** **[Coolify]** App → **Logs**, per service.
- **Do not scale the API** to more than one container: the fulfilment loop is designed for one (the
  database lock keeps a second one harmless, but it does nothing useful).
- **Sign-ins stay apart.** The dashboard's sign-in cookie is set for `admin.gamearck.com` only (no
  `Domain` attribute), so the browser never sends it to `gamearck.com` or any other name, and the store's
  cookies never reach the dashboard. Keep it that way: never set a cookie for `.gamearck.com` (all
  subdomains) in either app.

---

## 11. Future development environment (not created yet)

Everything above is ready for a second, separate environment. Nothing in the code or in
`docker-compose.prod.yml` names a domain: each environment gets its addresses from its own Coolify settings.
Do **not** create it until you decide to.

|                                                                                     | Production                        | Development (future)                                                                                                      |
| ----------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Git branch                                                                          | `main`                            | `dev` (CI already checks pushes and pull requests to `dev`)                                                               |
| Coolify environment                                                                 | `production`                      | `dev` (Project GameArc → **+ Add environment**)                                                                           |
| Store                                                                               | `https://gamearck.com:3002`       | `https://dev.gamearck.com:3002`                                                                                           |
| Dashboard                                                                           | `https://admin.gamearck.com:3001` | `https://dev-admin.gamearck.com:3001`                                                                                     |
| API                                                                                 | `https://api.gamearck.com:3000`   | `https://dev.api.gamearck.com:3000`                                                                                       |
| Database and volume                                                                 | its own                           | its own (a new app has its own volume; never point it at production)                                                      |
| `JWT_ACCESS_SECRET`, `NEXTAUTH_SECRET`, `CODES_ENCRYPTION_KEY`, `POSTGRES_PASSWORD` | its own                           | **new** values (5.1)                                                                                                      |
| Cashly and provider keys                                                            | live                              | Cashly sandbox (`CASHLY_SANDBOX=true`), `FOXRELOAD_TEST_MODE=true`, `GAMESDROP_TEST_MODE=true`, providers' test keys only |
| R2 images                                                                           | bucket root                       | **same** bucket, `R2_KEY_PREFIX=dev`                                                                                      |

Development's addresses go in its own variables: `PUBLIC_URL=https://dev.api.gamearck.com`,
`NEXTAUTH_URL=https://dev-admin.gamearck.com`, `APP_URL` and `NEXT_PUBLIC_STORE_URL=https://dev.gamearck.com`,
`CORS_ORIGIN=https://dev.gamearck.com`. It needs three more DNS-only `A` records: `dev`, `dev-admin` and
`dev.api`.

**Cashly on development:** set `CASHLY_SANDBOX=true`, `CASHLY_SECRET_KEY=sk_test_…` and the same
`CASHLY_WEBHOOK_SECRET` as production (Cashly has one signing secret for test and live). Don't change the
webhook URL in Cashly's settings: each payment page names its own server (`PUBLIC_URL`), and that takes priority,
so development's sandbox webhooks reach `dev.api` and production's live ones reach `api`. Each server also
ignores a webhook or payment of the other mode (`data.mode` TEST / LIVE). Test a payment with Cashly's simulator
(Test Mode → Developers); the order is delivered as a test order.

**FoxReload on development:** FoxReload has no sandbox; the same API key places mock orders (`isMock: true`:
nothing is bought, the codes are fake). Set `FOXRELOAD_TEST_MODE=true`. Then every FoxReload order is a mock,
a real (non-test) order never goes to FoxReload, and an order FoxReload doesn't confirm as a mock is cancelled
before it is paid. With `CASHLY_SANDBOX=true` the API refuses `FOXRELOAD_TEST_MODE=false`, and with a FoxReload
key it won't start without the setting. FoxReload caps mock orders (`MOCK_ORDER_LIMIT_REACHED`) until the
account has a balance.

**GamesDrop on development:** GamesDrop has no sandbox; its test offer group `999` completes at once with a
`TEST_KEY_…` key. Set `GAMESDROP_TEST_MODE=true`. Catalog sync, balance and player checks stay real (read-only),
but every order buys offer 999 only, at the price `find-one` gives for it, and a real (non-test) order never goes
to GamesDrop. An answer that doesn't match (a quote or order for another offer, or a test key on a real order) is
not delivered. The same startup rules as FoxReload apply. GamesDrop keeps test orders in memory, so a test order
can be gone after their restart: it then shows as failed.

**Why development can't harm production images:** with `R2_KEY_PREFIX=dev`, every image it uploads goes
into the bucket's `dev/` folder and is saved as `/uploads/dev/<folder>/<file>`, so the stored path says where the
image is. Images it holds from a copy of production's data (`/uploads/<folder>/<file>`, the bucket root) still show,
but development never deletes them: its deletes only name keys inside `dev/`, and production's only keys outside
it. Uploads never overwrite an existing object in any environment. Use a separate R2 API token for development
(same bucket), so you can revoke it on its own.
