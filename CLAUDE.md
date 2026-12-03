## Deploy Configuration

- Platform: Vercel for both apps (monorepo, two projects)
- Merge method: squash
- Deploy trigger: Vercel's GitHub integration deploys every push (production from `main`, previews from branches)
- Project type: web app + API (monorepo)

### Services

- Web: Vercel project `sanchay-web` (prj_wP5K86MQqZVuBEMmN4zAHsBjVCZX), root `apps/web`, https://sanchay-web.vercel.app
- API: Vercel project `sanchay-api` (prj_R54cYJ8kxnhL8LWTjrRRxWQiOUj8), root `apps/api`, https://sanchay-api-nine.vercel.app
  - Express app runs as one serverless function: `apps/api/api/index.js` loads the tsup bundle `dist/vercel.js`; `apps/api/vercel.json` rewrites every path to it
  - Health check: https://sanchay-api-nine.vercel.app/api/v1/health
- Database: Supabase Postgres

### Required API env vars (Vercel project `sanchay-api`)

- DATABASE_URL: Supabase pooled URL (port 6543, `?pgbouncer=true`)
- DIRECT_URL: Supabase direct URL (port 5432), used by migrations
- NEXTAUTH_SECRET: same value as the web project
- CORS_ORIGIN: https://sanchay-web.vercel.app
- REDIS_URL, SENTRY_DSN: optional

### Migrations

Not run on deploy. After a schema change, run from a machine with production env:
`DATABASE_URL=... DIRECT_URL=... pnpm --filter @sanchay/db db:migrate`

`apps/api/Dockerfile` still builds a standalone container (runs migrations on start) if the API ever moves off Vercel.
