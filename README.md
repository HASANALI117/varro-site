<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-light.png" />
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/banner-dark.png" />
    <img alt="Varro" src=".github/assets/banner-dark.png" width="420" />
  </picture>
</p>

<h3 align="center">The web platform for Varro, your personal media server.</h3>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-ffb2c6?style=flat-square&labelColor=0c0d1b" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-ccc2f5?style=flat-square&labelColor=0c0d1b" />
  <img alt="TypeScript and Drizzle" src="https://img.shields.io/badge/TypeScript-Drizzle-ffad36?style=flat-square&labelColor=0c0d1b" />
  <a href="https://github.com/HASANALI117/varro-web"><img alt="varro-web" src="https://img.shields.io/badge/web-varro--web-21254c?style=flat-square&labelColor=0c0d1b" /></a>
  <a href="https://github.com/HASANALI117/varro-plugin"><img alt="varro-plugin" src="https://img.shields.io/badge/plugin-varro--plugin-21254c?style=flat-square&labelColor=0c0d1b" /></a>
</p>

<p align="center">
  <a href="#features">Features</a> &nbsp;&middot;&nbsp;
  <a href="#ecosystem">Ecosystem</a> &nbsp;&middot;&nbsp;
  <a href="#setup">Setup</a> &nbsp;&middot;&nbsp;
  <a href="#scripts">Scripts</a> &nbsp;&middot;&nbsp;
  <a href="#server-api">Server API</a> &nbsp;&middot;&nbsp;
  <a href="#license">License</a>
</p>

---

## Features

| Area                   | What's included                                                                                                 |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------- |
| **Homepage & Plans**   | Marketing homepage, Varro Remote & Varro Pass plans, monthly/yearly billing toggle, and checkout flow.          |
| **Accounts & Sharing** | Email/password authentication via Better Auth, subscription management, and inviting members to linked servers. |
| **Server PIN Linking** | 4-character PIN linking flow (`/link`) connecting a home server to a Varro account.                             |
| **Sign in with Varro** | One-time authorization code flow (`/authorize`) for signing owners and invitees into linked servers.            |
| **Server Downloads**   | Dedicated `/download` page and packaging script for distributing the Varro Server bundle.                       |

Built with **Next.js 16 (App Router)**, **Better Auth**, **Drizzle ORM**, and **SQLite (libSQL)**.

---

## Ecosystem

Varro is split across three repositories that work together on top of a standard Jellyfin `12.4` server:

| Repository                                                                  | Role                                                                                      |
| :-------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| **[`varro-site`](https://github.com/HASANALI117/varro-site)** _(this repo)_ | Website, accounts, plans, server PIN linking, and Sign in with Varro authorization.       |
| **[`varro-web`](https://github.com/HASANALI117/varro-web)**                 | The web client served by Jellyfin (`--webdir dist`).                                      |
| **[`varro-plugin`](https://github.com/HASANALI117/varro-plugin)**           | Jellyfin `12.4` server plugin that redeems Sign in with Varro codes into server sessions. |

---

## Setup

```bash
git clone https://github.com/HASANALI117/varro-site.git
cd varro-site
npm install
cp .env.example .env.local
```

Set `BETTER_AUTH_SECRET` in `.env.local` to a random string (for example `openssl rand -base64 32`):

| Variable                          | Local value                            | Description                     |
| :-------------------------------- | :------------------------------------- | :------------------------------ |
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

---

## Scripts

| Script                               | Description                                |
| :----------------------------------- | :----------------------------------------- |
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

---

## Server API

Public CORS-enabled routes used by home servers for PIN linking, plan status, and Sign in with Varro:

| Route                                              | Response                                                              |
| :------------------------------------------------- | :-------------------------------------------------------------------- |
| `POST /api/pins` `{serverId, serverName, appUrl?}` | `{id, code, expiresAt}` (10-minute expiry)                            |
| `GET /api/pins/:id`                                | `{status: 'pending' \| 'linked' \| 'expired', serverId?, accountId?}` |
| `GET /api/servers/:serverId/plan`                  | `{linked, product: 'pass' \| 'remote' \| null, billing, renewsAt}`    |
| `POST /api/servers/:serverId/sign-in` `{code}`     | `{userId, name, email, role: 'owner' \| 'member', ownerId}`           |

---

## License

Licensed under [MIT](LICENSE).
