# Little Sprig

A plant based café website built with Next.js App Router, React, TypeScript and Tailwind CSS 4. It includes a live counter, click and collect ordering, a staff screen, a cake enquiry builder and a map.

## Run locally

Use Node.js 20 or later.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set a private value for `STAFF_PIN` in `.env.local` before opening `/staff`. The default database path creates `data/little-sprig.sqlite` automatically.

## Environment

| Name | Purpose |
| --- | --- |
| `STAFF_PIN` | PIN required to sign in to the team screen |
| `DATABASE_PATH` | SQLite file path, defaults to `data/little-sprig.sqlite` |
| `NEXT_PUBLIC_CAKE_EMAIL` | Address used by the cake enquiry link |
| `NEXT_PUBLIC_SITE_URL` | Canonical website address used by metadata and the sitemap |

## Data and hosting

The order and stock database is SQLite through `better-sqlite3`. Run this app on a Node server with a persistent writable disk, such as a small VPS or Fly.io or Railway with a volume. **Serverless hosts do not keep the SQLite file between instances and are not suitable for this setup.** Back up the database file as part of the deployment.

Online card payment is intentionally not included. Customers pay at the counter when they collect. Cake enquiries are sent by email.

The photo manifest is in `src/lib/photos.ts`. Add the owner supplied photographs to `public/photos` using the listed filenames. Until each file exists, its framed photo area shows its accessible description rather than a broken image.

## Checks

```powershell
npm run typecheck
npm run lint
npm run build
```

## Routes

The app includes `/`, `/today`, `/menu`, `/coffee`, `/cakes`, `/visit`, `/order`, `/order/[id]`, `/allergens`, `/privacy` and `/staff`. API routes provide counter stock, pickup slots, order status and staff actions. The staff screen is excluded from search indexing and requires the signed cookie issued after a valid PIN.
