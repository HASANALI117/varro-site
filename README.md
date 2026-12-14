# Varro

The web platform for **Varro**, a personal media server. Includes the marketing homepage, plans and checkout flow, Varro Server download page, accounts, 4-character server PIN linking, and Sign in with Varro.

Built with Next.js 16 (App Router), Better Auth, Drizzle ORM, and SQLite (libSQL).

## Setup

```bash
npm install
cp .env.example .env.local
```

Set `BETTER_AUTH_SECRET` in `.env.local` to a random string (for example `openssl rand -base64 32`):

| Variable                          | Local value                            | Description                     |
| --------------------------------- | -------------------------------------- | ------------------------------- |
| `DATABASE_URL`                    | `file:local.db`                        | SQLite file or libSQL/Turso URL |
| `BETTER_AUTH_URL`                 | `http://localhost:4000`                | Public site origin              |
| `NEXT_PUBLIC_APP_URL`             | `http://localhost:8096/web/`           | Local Varro app URL             |
| `NEXT_PUBLIC_SERVER_DOWNLOAD_URL` | `Varro-Server-win-x64.zip` release URL | Download page link              |
| `TMDB_API_KEY`                    | optional                               | Used by `npm run posters`       |

Run migrations and start the development server on <http://localhost:4000>:

```bash
npm run db:migrate
npm run dev
```

To populate `public/posters` with artwork for the titles in `src/data/films.ts`, add `TMDB_API_KEY` to `.env.local` and run `npm run posters`. To seed a local user, add `SEED_EMAIL` and `SEED_PASSWORD` to `.env.local` and run `npm run db:seed`.

## Scripts

| Script                               | Description                                |
| ------------------------------------ | ------------------------------------------ |
| `npm run dev`                        | Development server on port 4000            |
| `npm run build` / `npm start`        | Production build and server on port 4000   |
| `npm run lint`                       | ESLint                                     |
| `npm run typecheck`                  | Next.js route types and TypeScript check   |
| `npm run format` / `format:check`    | Prettier                                   |
| `npm test`                           | Vitest unit tests                          |
| `npm run test:e2e`                   | Playwright end-to-end tests                |
| `npm run posters`                    | Fetch poster artwork into `public/posters` |
| `npm run db:generate` / `db:migrate` | Generate and apply Drizzle migrations      |
| `npm run db:seed`                    | Create a local seeded account              |

## Server API

Public CORS-enabled routes used by home servers for PIN linking, plan status, and Sign in with Varro:

| Route                                              | Response                                                              |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| `POST /api/pins` `{serverId, serverName, appUrl?}` | `{id, code, expiresAt}` (10-minute expiry)                            |
| `GET /api/pins/:id`                                | `{status: 'pending' \| 'linked' \| 'expired', serverId?, accountId?}` |
| `GET /api/servers/:serverId/plan`                  | `{linked, product: 'pass' \| 'remote' \| null, billing, renewsAt}`    |
| `POST /api/servers/:serverId/sign-in` `{code}`     | `{userId, name, email, role: 'owner' \| 'member', ownerId}`           |

## License

[MIT](LICENSE)
