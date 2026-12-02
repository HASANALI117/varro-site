import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { backdropFile, FEATURED, FILMS, posterFile } from '../src/data/films';

/**
 * Downloads a poster for every film in src/data/films.ts from TMDB into public/posters, which is not in git:
 * the artwork belongs to the studios, so the repo only keeps the list of titles. Also the backdrop of the film
 * the app mock-ups feature. Files already downloaded are skipped. Needs TMDB_API_KEY in .env.local
 * (`npm run posters` loads that file): a v3 API key or a v4 read access token.
 */
const key = process.env.TMDB_API_KEY;
const DIR = path.join(process.cwd(), 'public', 'posters');

/** One TMDB API call. Errors never include the URL, because a v3 key travels in it. */
async function tmdb(pathname: string, params: Record<string, string>) {
  const url = new URL(`https://api.themoviedb.org/3${pathname}`);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  const bearer = key!.startsWith('eyJ'); // a v4 token is a JWT; a v3 key is 32 hex characters
  if (!bearer) url.searchParams.set('api_key', key!);
  const res = await fetch(url, { headers: bearer ? { Authorization: `Bearer ${key}` } : {} });
  if (res.status === 401) throw new Error('TMDB did not accept TMDB_API_KEY');
  if (!res.ok) throw new Error(`TMDB answered ${res.status} for ${pathname}`);
  return res.json() as Promise<{
    results?: { poster_path?: string | null; backdrop_path?: string | null }[];
  }>;
}

/** Saves one image, under another name first: a run that is cut off must not leave half a file that the next
 *  run skips. */
async function save(url: string, file: string) {
  const res = await fetch(url);
  if (res.ok) {
    writeFileSync(`${file}.part`, Buffer.from(await res.arrayBuffer()));
    renameSync(`${file}.part`, file);
  }
  return res;
}

async function main() {
  if (!key)
    throw new Error('Set TMDB_API_KEY in .env.local (a free key from themoviedb.org, Settings > API)');
  mkdirSync(DIR, { recursive: true });
  let have = 0;
  for (const [title, year] of FILMS) {
    const file = path.join(DIR, posterFile(title, year));
    if (existsSync(file)) {
      have++;
      continue;
    }
    const found = await tmdb('/search/movie', { query: title, year: String(year), include_adult: 'false' });
    const poster = found.results?.find((r) => r.poster_path)?.poster_path;
    if (!poster) {
      console.warn(`No poster found for ${title} (${year})`);
      continue;
    }
    const image = await save(`https://image.tmdb.org/t/p/w342${poster}`, file);
    if (!image.ok) {
      console.warn(`Could not download the poster for ${title} (${image.status})`);
      continue;
    }
    have++;
    console.log(`${title} (${year})`);
  }

  const { title, year } = FEATURED;
  const backdrop = path.join(DIR, backdropFile(title, year));
  if (!existsSync(backdrop)) {
    const found = await tmdb('/search/movie', { query: title, year: String(year), include_adult: 'false' });
    const image = found.results?.find((r) => r.backdrop_path)?.backdrop_path;
    if (image && (await save(`https://image.tmdb.org/t/p/w1280${image}`, backdrop)).ok)
      console.log(`Backdrop: ${title} (${year})`);
    else console.warn(`No backdrop for ${title} (${year}): the app mock-ups keep the made-up film`);
  }
  console.log(`${have} of ${FILMS.length} posters in public/posters. Restart the site to show them.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
