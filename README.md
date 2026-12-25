# Thalo Properties (placeholder name)

Real estate website: land, houses, flats and shops for sale and rent, with local land units, visit requests, an owner "sell with us" form and a staff admin.

## Run locally
```bash
cp .env.example .env      # fill DATABASE_URL, ADMIN_PASSWORD, JWT_SECRET
npm install
npm run dev               # http://localhost:3016
```
Staff admin: http://localhost:3016/admin (password = `ADMIN_PASSWORD` in `.env`).

### Local database
Production uses Neon's HTTP driver. Locally, Neon's HTTP proxy runs in front of Postgres. It must log in as a superuser, with a password in the address even if Postgres does not ask for one:
```bash
docker start thalo-realestate-neon-proxy     # already created on this Mac
# first time only:
docker run -d --name thalo-realestate-neon-proxy -p 4448:4444 \
  -e PG_CONNECTION_STRING=postgres://SUPERUSER:PASS@host.docker.internal:5432/thalo_realestate \
  ghcr.io/timowilhelm/local-neon-http-proxy:main
```
Use `db.localtest.me` as the host in `DATABASE_URL`. Create the tables, then the sample data:
```bash
sed 's/--> statement-breakpoint//' drizzle/0000_init.sql | psql -h 127.0.0.1 -U USER -d thalo_realestate
npm run db:seed           # default settings + 10 SAMPLE properties
npm run db:demo:remove    # delete the samples
```
Against Neon, use `npx drizzle-kit migrate` instead of the `sed` line.

## Photo upload (Cloudinary, free plan)
Create an **unsigned** upload preset, then set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` in `.env`, and under `vars` in `wrangler.jsonc` for the live site. Until then, staff can only paste photo links.

## Deploy (Cloudflare Workers)
1. Set `NEXT_PUBLIC_APP_URL` in `wrangler.jsonc` (it is `https://example.com` now).
2. `npx wrangler secret put` for `DATABASE_URL`, `JWT_SECRET` and `ADMIN_PASSWORD`.
3. Commit to git, then `npm run cf:deploy`. It builds the last commit in a clean copy so `.env` is never uploaded.

## Before launch
- Name and logo: `src/lib/site.ts`, `src/components/site/logo.tsx`, `src/app/icon.svg`.
- Admin → Settings: phone numbers, address, map, hours, areas.
- Delete the sample properties.
- The home-page aerial photo is a stock photo, not Udayapur. When you replace `public/plots-*.webp`, redraw `PARCELS` in `src/app/(site)/page.tsx`.
