# short-url

A standalone URL shortener that serves links at the root of **`url.parvezhossainme.com`**:

```
https://url.parvezhossainme.com/<code>  ->  https://target.example.com/...
```

Extracted from a larger portfolio app into a focused Next.js project.

## Stack

| Layer     | Choice                                   |
| --------- | ---------------------------------------- |
| Framework | Next.js 16 (App Router, Turbopack)       |
| UI        | React 19, Tailwind CSS v4, shadcn/ui     |
| Database  | Neon Postgres                            |
| ORM       | Prisma 7 (`prisma-client` + Neon driver adapter) |

## Getting started

```bash
npm install
cp .env.example .env   # then fill in your Neon credentials
npm run db:push        # create the short_urls table
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable                | Used by              | Notes                                                      |
| ----------------------- | -------------------- | ---------------------------------------------------------- |
| `DATABASE_URL`          | App runtime          | Neon **pooled** connection (hostname contains `-pooler`)   |
| `DATABASE_URL_UNPOOLED` | Prisma CLI           | Neon **direct** connection, for `migrate` / `db push`      |
| `NEXT_PUBLIC_BASE_URL`  | Link generation / UI | Public origin, no trailing slash                           |

Copy both strings from the Neon console under **Connect**.

## Scripts

| Script              | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the dev server                         |
| `npm run build`     | Production build                             |
| `npm start`         | Serve the production build                   |
| `npm run lint`      | ESLint                                       |
| `npm run typecheck` | Generate route types + run `tsc --noEmit`    |
| `npm run db:push`   | Push the schema to the database              |
| `npm run db:migrate`| Create and apply a migration                 |
| `npm run db:studio` | Open Prisma Studio                           |

`prisma generate` runs automatically on `npm install` (see `postinstall`).

## Routes

| Route                 | Method   | Purpose                                                   |
| --------------------- | -------- | --------------------------------------------------------- |
| `/`                   | `GET`    | Shortener UI (create form + QR)                           |
| `/api/url-short`      | `GET`    | List all short links as JSON                              |
| `/api/url-short`      | `POST`   | Create a link: `{ "url": string, "customCode"?: string }` |
| `/<code>`             | `GET`    | Increment clicks and redirect to the target URL           |

### Creating a link

```bash
curl -X POST http://localhost:3000/api/url-short \
  -H "Content-Type: application/json" \
  -d '{"url":"example.com","customCode":"launch"}'
```

```json
{
  "item": { "code": "launch", "targetUrl": "https://example.com/", "clicks": 0, "createdAt": "..." },
  "shortUrl": "https://url.parvezhossainme.com/launch"
}
```

## Notes

- **Root-level codes.** Because short links live at `/<code>`, a small set of route names (`api`, `_next`, `favicon.ico`, …) is reserved and rejected for custom codes. See `lib/reserved-codes.ts`.
- **Prisma 7.** The client is generated into `generated/prisma` and imported from `@/generated/prisma/client` (not `@prisma/client`). CLI config lives in `prisma7.config.ts`; the connection is provided at runtime via `@prisma/adapter-neon` in `lib/prisma.ts`.
- **Clicks** increment on every redirect via a single `UPDATE ... clicks = clicks + 1`.

## Deploying

1. Set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `NEXT_PUBLIC_BASE_URL` in your host's environment.
2. Point the `url.parvezhossainme.com` domain at the deployment and set it as the canonical origin in `NEXT_PUBLIC_BASE_URL`.
