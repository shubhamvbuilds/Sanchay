# Sanchay

A personal library for the links you mean to come back to. Save repos, videos, articles and PDFs, sort them into collections, and find any of them in seconds.

- **Web app**: Next.js 15, React 19, Tailwind v4, TanStack Query, NextAuth (Google, plus email sign-in in development)
- **API**: Express, Prisma, Postgres, optional Redis/BullMQ for background scraping
- **Chrome extension**: save the current tab with an API key
- **Share target**: installable PWA; share a link from your phone to `/save`

```
apps/
  web/        Next.js app (landing, dashboard, settings, /save)
  api/        Express REST API  (/api/v1/...)
  extension/  Chrome MV3 popup
packages/
  db/         Prisma schema, migrations, client
  types/      Shared TypeScript types
  validators/ Shared zod schemas
```

## Features

- Paste a link (or press `N`, or paste anywhere on the page) and it saves with its title, description, site icon and preview image
- Collections with rename and delete. Deleting a collection moves its links to Unsorted
- Search across title, URL, description, notes and tags, with partial matches
- Filter by type (article, repo, video, PDF) and tag, sort by newest, oldest or title
- Grid and list views, light and dark themes, works on mobile
- Edit a link's title, collection, type, tags and notes. Remove it with undo
- Saving the same link twice shows the existing one instead of a duplicate
- API keys for the extension and scripts, revocable from Settings

## Run it locally

Requirements: Node 20+, pnpm 9, Postgres. Redis is optional.

```bash
pnpm install
createdb sanchay
```

Create env files from the examples and set the same `NEXTAUTH_SECRET` in both (`openssl rand -base64 32`):

```bash
cp apps/api/.env.example apps/api/.env          # DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET
cp apps/web/.env.example apps/web/.env.local    # NEXTAUTH_URL, NEXTAUTH_SECRET, NEXT_PUBLIC_API_URL
cp packages/db/.env.example packages/db/.env    # DATABASE_URL, DIRECT_URL
```

For a local Postgres both database URLs can be `postgresql://<you>@localhost:5432/sanchay`.

```bash
pnpm --filter @sanchay/db db:migrate   # apply migrations
pnpm --filter @sanchay/db db:generate  # generate Prisma client
pnpm dev                               # web on :3000, api on :3001
```

Open http://localhost:3000. In development the sign-in page accepts any email without a password. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `apps/web/.env.local` for Google sign-in.

### Chrome extension

```bash
pnpm --filter @sanchay/extension build
```

Load `apps/extension/dist` as an unpacked extension in `chrome://extensions`, create a key in Settings and paste it into the popup. It talks to the production API (`https://sanchay-api-nine.vercel.app`) by default; set Server to `http://localhost:3001` to use a local API.

## Tests

```bash
pnpm --filter @sanchay/api test
pnpm --filter @sanchay/web test
```

## API

All routes live under `/api/v1` and take `Authorization: Bearer <token>`, where the token is the session JWT from the web app or an `sk_` API key. The account is created on the first authenticated request.

| Method             | Path                     | Notes                                                                                      |
| ------------------ | ------------------------ | ------------------------------------------------------------------------------------------ |
| GET                | `/health`                | No auth                                                                                    |
| GET                | `/resources`             | `q`, `collection`, `type`, `tag`, `sort` (`newest`, `oldest`, `title`), `page`, `pageSize` |
| GET                | `/resources/facets`      | Counts by type and top tags, optional `collection`                                         |
| POST               | `/resources`             | `{ url, collectionId?, notes?, tags? }`. Returns `duplicate: true` when already saved      |
| PATCH              | `/resources/:id`         | `title`, `collectionId`, `type`, `tags`, `notes`                                           |
| POST               | `/resources/:id/refresh` | Re-scrape title and preview                                                                |
| DELETE             | `/resources/:id`         |                                                                                            |
| GET, POST          | `/collections`           |                                                                                            |
| PATCH, DELETE      | `/collections/:id`       | Unsorted can't be renamed or deleted                                                       |
| GET                | `/metadata?url=`         | Preview a link without saving it                                                           |
| GET, PATCH, DELETE | `/users/me`              | DELETE removes the account and all data                                                    |
| GET, POST, DELETE  | `/api-keys`              | Session JWT only                                                                           |

The scraper refuses localhost and private network addresses.

## Deploy

Both apps deploy to Vercel as separate projects (root directories `apps/web` and `apps/api`); details in `CLAUDE.md`. The API runs as a single serverless function. Set `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET` and `CORS_ORIGIN` on the API project, and `NEXT_PUBLIC_API_URL` on the web project to the API's URL. Migrations don't run on deploy: run `pnpm --filter @sanchay/db db:migrate` against production after a schema change.
