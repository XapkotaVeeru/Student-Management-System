# Deploying the Student Management System

The app has three parts, and hosting means running all three somewhere with HTTPS:

| Part | What it is | Needs |
| --- | --- | --- |
| **Database** | PostgreSQL | A running PostgreSQL server and backups |
| **API** | ASP.NET Core 9 (`StudentManagement.Web`) | A host that runs a container (or .NET 9) |
| **Frontend** | Static files built by Vite (`npm run build` makes the `dist` folder) | Any static host, plus a rule that sends unknown paths to `index.html` |

The API creates its tables itself on every start (`MigrateAsync`) and creates the first administrator
the first time it runs, so there is no separate database setup step.

## Choose an option

| | A. One server with Docker Compose | B. Managed services |
| --- | --- | --- |
| How | One small Linux server runs the database, API and frontend | Frontend on a static host, API on a container host, database on a managed PostgreSQL |
| Effort | About an hour the first time | About an hour, spread over three dashboards |
| Control | Full | Less |
| Upkeep | You update the server and take backups | The providers do most of it |
| Good for | Schools, demos, learning, simple and predictable cost | No server administration at all |

Prices and free plans change often, so check each provider's current plans before choosing.
Some free plans put the API to sleep when it is idle, which makes the first request slow.

---

## Option A: one server with Docker Compose

The repository files that make this work are `Dockerfile`, `docker-compose.yml`, `.env.example`,
`.dockerignore` (repository root) and `frontend/Dockerfile`, `frontend/Caddyfile`, `frontend/.dockerignore` (frontend folder).
Caddy serves the frontend, forwards `/api` to the API, and gets a free HTTPS certificate on its own.

### Before you start (once, on your computer)

The frontend image uses `npm ci`, which needs `package-lock.json` to match `package.json`:

```bash
cd frontend
npm install          # updates package-lock.json
cd ..
git add frontend/package-lock.json
git commit -m "Update lock file"
```

Also make sure `.env` is in your `.gitignore` so your passwords are never committed.

### Steps

1. **Get a Linux server** (for example Ubuntu 24.04 with 1 to 2 GB of RAM) from any VPS provider. Note its IP address.
2. **Point your domain at it.** Create an `A` record for `school.example.com` with the server's IP address.
3. **Install Docker** on the server:

   ```bash
   curl -fsSL https://get.docker.com | sh
   ```

4. **Open the ports** 80 and 443 (and keep 22 for SSH). With the `ufw` firewall:

   ```bash
   sudo ufw allow 22 && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
   ```

5. **Put the project on the server** (`git clone` your repository, or copy it with `scp`).
6. **Create the settings file** and fill it in:

   ```bash
   cp .env.example .env
   nano .env
   ```

   | Setting | Meaning |
   | --- | --- |
   | `DOMAIN` | Your address without `https://`, for example `school.example.com` |
   | `DB_PASSWORD` | A strong database password |
   | `JWT_KEY` | At least 32 random characters. Make one with `openssl rand -base64 48` |
   | `ADMIN_PASSWORD` | The first administrator's password (the username is `admin`) |

7. **Start everything** (the first build takes a few minutes):

   ```bash
   docker compose up -d --build
   ```

8. **Check it started:**

   ```bash
   docker compose ps
   docker compose logs -f api      # Ctrl+C to stop watching
   ```

9. **Open** `https://school.example.com/login` and log in as `admin` with your `ADMIN_PASSWORD`.
   `https://school.example.com/health` should answer `Healthy`.

**Trying it on your own computer first:** set `DOMAIN=localhost`, run the same command, and open
`https://localhost`. Your browser will warn about the certificate, because Caddy makes a local one.

### Updating

```bash
git pull
docker compose up -d --build
```

Your data stays in the `db-data` volume. New database changes are applied when the API starts.

### Backups (do this before you rely on it)

```bash
# Save a copy
docker compose exec -T db pg_dump -U school student_management > backup-$(date +%F).sql

# Restore a copy
cat backup-2026-12-08.sql | docker compose exec -T db psql -U school student_management
```

Run the first command from a daily `cron` job and copy the files off the server. A backup that lives
only on the same server is lost with it.

---

## Option B: managed services

Everything is configured through each provider's dashboard.

### 1. Database

Create a PostgreSQL database and copy its connection details. The API needs the .NET (Npgsql) format:

```
Host=HOST;Port=5432;Database=DBNAME;Username=USER;Password=PASSWORD;SSL Mode=Require
```

Managed databases usually require `SSL Mode=Require`. If the connection fails with a certificate error,
add `;Trust Server Certificate=true`.

### 2. API

Deploy the repository's `Dockerfile` on a container host (for example Render, Railway, Fly.io or
Azure App Service for Containers). Set these environment variables:

| Variable | Value |
| --- | --- |
| `ConnectionStrings__DefaultConnection` | The connection string from step 1 |
| `Jwt__Key` | At least 32 random characters |
| `Seed__AdminPassword` | The first administrator's password |
| `Cors__AllowedOrigins__0` | The frontend's address, for example `https://school.example.com` (no trailing slash) |
| `Cors__AllowedOrigins__1` | The same address again (this replaces the second default origin) |
| `ASPNETCORE_ENVIRONMENT` | `Production` |

The container listens on port **8080**. Set the platform's port setting to 8080 (or, if the platform
chooses the port, set `ASPNETCORE_HTTP_PORTS` to that port). Use `/health` as the health check path.

### 3. Frontend

Deploy the `frontend` folder to Netlify, Vercel or Cloudflare Pages:

| Setting | Value |
| --- | --- |
| Root directory | `frontend` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_URL` = the API's address, for example `https://school-api.example.com` |

The files `frontend/public/_redirects` (Netlify and Cloudflare Pages) and `frontend/vercel.json` (Vercel)
make page refreshes work on addresses such as `/admin/users`.

> `VITE_API_URL` is baked into the app **when it is built**. If you change it, build again.

---

## Production checklist

- [ ] HTTPS everywhere. The frontend and the API must both use `https://`, or browsers block the requests.
- [ ] A strong, private `Jwt__Key` (32+ characters) and a strong admin password. Never commit them.
- [ ] `Cors__AllowedOrigins` lists only your real frontend address, written exactly (scheme and host, no trailing slash).
- [ ] The database port is **not** open to the internet. In Option A it is not published.
- [ ] Backups run automatically, and you have tried restoring one.
- [ ] `ASPNETCORE_ENVIRONMENT=Production`, so Swagger and development features are off.
- [ ] Log in once, then change the administrator's password from the account menu.
- [ ] Watch `/health` with an uptime monitor.
- [ ] Server logs: container platforms keep console output. Read it first when something fails.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| Page loads, but login says it cannot reach the server or shows a CORS error | `Cors__AllowedOrigins__0` must match the address in the browser exactly. Check `VITE_API_URL` too, and rebuild the frontend after changing it |
| Refreshing `/admin/users` shows a 404 page | The "send unknown paths to `index.html`" rule is missing. Option A has it in the Caddyfile. Options B use `_redirects` or `vercel.json` |
| The API container keeps restarting | Run `docker compose logs api`. Usually `Jwt__Key`, the connection string or `Seed__AdminPassword` is missing |
| Database connection error on a managed database | Add `SSL Mode=Require` (and maybe `Trust Server Certificate=true`) to the connection string |
| "Mixed content" errors in the browser | The frontend is on `https` but `VITE_API_URL` is `http`. Use the `https` address and rebuild |
| Caddy does not get a certificate | The domain's DNS record must point to the server, and ports 80 and 443 must be open |
| `npm ci` fails when building the frontend image | `package-lock.json` is out of date. Run `npm install` in `frontend` and commit the lock file |
| Admin password does not work | The password is only used when the administrator is first created. To start over, delete the admin row in the `Users` table, set a new `Seed__AdminPassword`, and restart the API |

## Not tested

These files were written from reading the project and have **not** been built or run, because there
is no Docker or .NET environment where they were produced. Expect to fix small things on the first
build, and paste any error here if you want help.
