# Varro site

The website for Varro, a personal media server built on Jellyfin. It has:

- the homepage, plans and a download page for Varro Server for Windows;
- Varro accounts (email and password), a demo checkout for Varro Remote and Varro Pass, and an account page;
- PIN linking: a home server running the Varro app links to an account, and then reads that account's plan
  from this site.

Built with Next.js 16 (App Router), better-auth, Drizzle and SQLite (libSQL). The design is in
[`docs/design.md`](docs/design.md) and the build plan in [`docs/plan.md`](docs/plan.md).

## Setup

```bash
npm install
cp .env.example .env.local
```

In `.env.local`, set `BETTER_AUTH_SECRET` to a long random string (for example `openssl rand -base64 32`).
The other variables:

| Variable                          | Local value                                   | What it is                         |
| --------------------------------- | --------------------------------------------- | ---------------------------------- |
| `DATABASE_URL`                    | `file:local.db`                               | SQLite file, or a libSQL/Turso URL |
| `BETTER_AUTH_URL`                 | `http://localhost:4000`                       | Where the site runs                |
| `NEXT_PUBLIC_APP_URL`             | `http://localhost:8096/web/`                  | "Open Varro" buttons               |
| `NEXT_PUBLIC_SERVER_DOWNLOAD_URL` | the latest `Varro-Server-win-x64.zip` Release | Download page button               |
| `TMDB_API_KEY`                    | optional: your TMDB API key                   | Only for `npm run posters`         |

Then create the database and start the site on <http://localhost:4000>:

```bash
npm run db:migrate
npm run dev
```

### Demo account

`npm run db:seed` creates an account from `SEED_NAME` (default `Demo`), `SEED_EMAIL` and `SEED_PASSWORD`. Add them
to `.env.local`, which must exist because the script loads it (it also holds `BETTER_AUTH_SECRET` and
`DATABASE_URL`), then run it once after `npm run db:migrate`:

```bash
# in .env.local
SEED_EMAIL=demo@varro.test
SEED_PASSWORD=<a long random password>

npm run db:seed
```

Keep the password out of the command line, where it ends up in your shell history.

The team's demo account is listed in `brand/test-accounts.md` in the project folder, not in this repo.

## Homepage art

**Real film posters.** The library wall and the app mock-ups show made-up posters until you fetch real ones:

1. Get a free API key at <https://www.themoviedb.org> (Settings, then API) and add `TMDB_API_KEY=...` to `.env.local`.
2. Run `npm run posters`. It saves a poster for each film in `src/data/films.ts` to `public/posters`, and the
   backdrop of the film the app mock-ups feature (`FEATURED` in the same file).
3. Restart the site.

`public/posters` is not in git: the artwork belongs to the studios. With posters in place, the footer shows the notice
TMDB asks for. Edit `src/data/films.ts` to change the films.

**The hero photo in two layers.** The palms move in front of the sky, so the hero photo is cut into
`src/assets/art/hero-back.jpg` and two `hero-palm-*.webp` files. To redo the cut after replacing the photo
(Python with OpenCV, NumPy and Pillow):

```bash
python scripts/plates/cut.py path/to/hero.png ../plates      # a work folder outside the repo
python scripts/plates/check.py path/to/hero.png ../plates    # how clean is the cut?
python scripts/plates/export.py ../plates src/assets/art     # prints the palm widths for Hero.module.css
```

The cut expects the same kind of picture: dark palms at the left and right edges against a brighter sky.
A new photo also means new numbers in `Hero.module.css`: the palm widths the export prints, the photo's shape in
`.scene`, and where the sun and its reflection are (`.bloom`, `.glints`).

**The city's twinkling windows** are listed in `src/data/cityLights.ts`, found in the photo by
`scripts/plates/city_lights.py` (see its first lines). Run it again if the city photo changes.

**How fast scenes follow the scroll** is one number, `GLIDE` in `src/components/home/Motion.tsx`.

## Scripts

| Script                               | What it does                                                          |
| ------------------------------------ | --------------------------------------------------------------------- |
| `npm run dev`                        | Development server on port 4000                                       |
| `npm run posters`                    | Fetch real film posters from TMDB (needs `TMDB_API_KEY`)              |
| `npm run build` / `npm start`        | Production build, served on port 4000                                 |
| `npm run lint`                       | ESLint                                                                |
| `npm run typecheck`                  | Route types and `tsc`                                                 |
| `npm run format` / `format:check`    | Prettier                                                              |
| `npm test`                           | Vitest unit tests                                                     |
| `npm run test:e2e`                   | Playwright, against a fresh `e2e.db` on port 3100                     |
| `npm run db:generate` / `db:migrate` | Drizzle migrations: generate from the schema, apply to `DATABASE_URL` |
| `npm run db:seed`                    | Create the demo account                                               |

## How the Varro app links

A Varro account owns the subscription; a home server is linked to one account with a PIN, PIN-based:

1. An admin opens _Dashboard › Varro account_ in the Varro app.
2. The app calls `POST /api/pins` and shows a 4-letter code and the `/link` address.
3. The person signs in on this site, opens `/link` and enters the code.
4. The app polls `GET /api/pins/:id` until it says `linked`, then reads the plan from
   `GET /api/servers/:serverId/plan`.

The three routes are public and open to any origin (CORS), because home servers live at any address:

| Route                                     | Returns                                                            |
| ----------------------------------------- | ------------------------------------------------------------------ |
| `POST /api/pins` `{serverId, serverName}` | `{id, code, expiresAt}`; codes expire after 10 minutes             |
| `GET /api/pins/:id`                       | `{status: 'pending' \| 'linked' \| 'expired'}`                     |
| `GET /api/servers/:serverId/plan`         | `{linked, product: 'pass' \| 'remote' \| null, billing, renewsAt}` |

Servers are unlinked from the account page.

## Demo only

 Known limits:

- **Payments:** checkout is a demo. No payment is taken; it just records a subscription.
- **Account recovery:** no email verification or password reset.
- **Server sign-in:** a Varro account does not sign you in to a server. Server users stay separate.
- **Enforcement:** features are checked in the app only, and a server Id can be faked. Real enforcement would
  need a signed entitlement checked by the server.
- **Abuse protection:** no rate limiting on the PIN routes beyond the 10-minute expiry.
- **Site address:** the Varro app has `http://localhost:4000` built in, so plans only work in a browser on the
  machine running this site. Hosting the site and changing `VARRO_SITE_URL` in
  `jellyfin-web/src/utils/premium.ts` lifts this.
- **Linking:** anyone who knows a server's Id can link that server to their own account.
- **Migrations:** `npm run db:migrate` reads `DATABASE_URL` from the shell, not from `.env.local` (unset, it uses
  `file:local.db`).
