# Varro site

The website for Varro, a personal media server built on Jellyfin. It has:

- the homepage, plans and a download page for Varro Server for Windows;
- Varro accounts (email and password), a checkout for Varro Remote and Varro Pass (no payment is taken), and an account page;
- PIN linking: a home server running the Varro app links to an account, and then reads that account's plan
  from this site;
- Sign in with Varro: the server's owner, and people they invite, sign in to the Varro app with their Varro
  account, PIN-based (with the Varro Accounts plugin on the server).

Built with Next.js 16 (App Router), better-auth, Drizzle and SQLite (libSQL).

## The Varro repos

| Repo                                                          | What it is                                                                                               |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [`varro-site`](https://github.com/HASANALI117/varro-site)     | This website: accounts, plans, PIN linking, Sign in with Varro                                           |
| [`varro-web`](https://github.com/HASANALI117/varro-web)       | The Varro app: a rebranded fork of jellyfin-web 12.4 with the paywalls and the Sign in with Varro button |
| [`varro-plugin`](https://github.com/HASANALI117/varro-plugin) | Varro Accounts, a Jellyfin plugin that turns a Sign in with Varro code into a Jellyfin session           |
| [`jellyfin`](https://github.com/jellyfin/jellyfin)            | The server, unmodified, tag `v12.4`                                                                      |

`scripts/package-server.ps1` expects them side by side in one folder (`jellyfin`, `varro-web`, `varro-plugin`,
`varro-site`).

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

### Trying it locally

Use your own accounts; none ship with the code. The Jellyfin startup wizard creates the server's first
administrator. Website accounts come from `/signup` (or `npm run db:seed`, above). To try invites, create a
second website account and invite it from the first account's `/account` page; any third account shows the
"no access" refusal.

## Homepage art

**Real film posters.** The library wall and the app mock-ups show made-up posters until you fetch real ones:

1. Get a free API key at <https://www.themoviedb.org> (Settings, then API) and add `TMDB_API_KEY=...` to `.env.local`.
2. Run `npm run posters`. It saves a poster for each film in `src/data/films.ts` to `public/posters`, and the
   backdrop of the film the app mock-ups feature (`FEATURED` in the same file).
3. Restart the site.

`public/posters` is committed in git so fresh clones show real posters right away; re-run `npm run posters` after editing `src/data/films.ts` to fetch new titles. With posters in place, the footer shows the TMDB notice.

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

**Smooth scrolling** is [Lenis](https://github.com/darkroomengineering/lenis), set up in
`src/components/ui/SmoothScroll.tsx` (its `lerp` or `duration` options change the feel). The scenes follow the
scroll directly; `GLIDE` in `src/components/home/Motion.tsx` only eases the mouse tilt.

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

## Sign in with Varro

The server's owner and the people they invite sign in to the Varro app with their Varro account:

1. The app's login page has a **Sign in with Varro** button. It opens `/authorize?server=<server Id>&state=<random>`.
2. This site asks the person to sign in, checks they are the server's owner or invited (`/account`, _People with
   access_), and shows a confirm page.
3. **Continue** sends the browser back to the app (the `appUrl` the app sent when the server was linked) with
   `?varro_code=...&varro_state=...`. The code works once, for 2 minutes; only its hash is stored.
4. The app checks the state and posts the code to the server's Varro Accounts plugin, which redeems it here and
   starts a Jellyfin session: the owner as an administrator, invitees as regular users.

The plugin also records which account an administrator of the server linked it to (it reads the claimed PIN), and
refuses every sign-in while this site names a different owner. Without that, anyone could link someone else's
server Id here and sign in to it as its administrator.

| Route                                              | Returns                                                                   |
| -------------------------------------------------- | ------------------------------------------------------------------------- |
| `POST /api/pins` `{serverId, serverName, appUrl?}` | as above; `appUrl` (http or https) is where sign-in returns to            |
| `GET /api/pins/:id`                                | when linked, also `{serverId, accountId}`: who claimed it                 |
| `POST /api/servers/:serverId/sign-in` `{code}`     | `{userId, name, email, role: 'owner' \| 'member', ownerId}`, or 400 / 403 |

## Known limits

- **Payments:** checkout takes no payment; it records a subscription.
- **Account recovery:** no email verification or password reset.
- **Invites:** by the email of an existing Varro account, and emails are not verified, so an invite trusts
  whoever registered that address. No invite email is sent. Removing someone stops their next sign-in; sessions
  they already have run until they sign out.
- **Sign-in address:** sign-in returns to the address the server was linked from, and the state is kept per
  browser tab and address. It works only in a browser that reaches the app at that same address; link again
  from another address to change it.
- **Relinking:** anyone who knows a server's Id can still link it to their own account here. The plugin then
  refuses all Sign in with Varro until an administrator of the server links it again (so it is a denial of
  service, not a takeover), and the server's plan becomes theirs.
- **Other apps:** only the Varro web app has the button; other Jellyfin apps use local server users.
- **Link PINs:** whoever claims a server's open PIN first becomes its owner, and with Sign in with Varro that
  makes them its administrator. Codes are 4 characters, open for 10 minutes and not rate limited, and the
  app does not show which account claimed the PIN.
- **Enforcement:** features are checked in the app only, and a server Id can be faked. Real enforcement would
  need a signed entitlement checked by the server.
- **Abuse protection:** no rate limiting on the PIN routes beyond the 10-minute expiry.
- **Site address:** the Varro app has `http://localhost:4000` built in, so plans only work in a browser on the
  machine running this site. Hosting the site and changing `VARRO_SITE_URL` in
  `varro-web/src/utils/premium.ts` lifts this.
- **Migrations:** `npm run db:migrate` reads `DATABASE_URL` from the shell, not from `.env.local` (unset, it uses
  `file:local.db`).

## License

The code and the site's own images are under the [MIT License](LICENSE). 

- the film posters in `public/posters`: artwork owned by the films' studios, fetched from TMDB
  ([themoviedb.org](https://www.themoviedb.org)); this site uses the TMDB API but is not endorsed or certified by TMDB;
- the fonts in `src/assets/fonts` (Big Shoulders Display, Noto Sans), under the SIL Open Font License 1.1.
