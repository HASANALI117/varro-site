import 'server-only';

import { existsSync } from 'node:fs';
import path from 'node:path';

import { FILMS, posterFile } from '@/data/films';

let found: string[] | undefined;

/**
 * Real film posters to show instead of the made-up ones: the files `npm run posters` has put in public/posters,
 * as URLs, in the order of src/data/films.ts. Empty when none have been fetched (a fresh clone, CI).
 * Read once per server start.
 */
export function filmPosters(): string[] {
  found ??= FILMS.map(([title, year]) => posterFile(title, year))
    .filter((file) => existsSync(path.join(process.cwd(), 'public', 'posters', file)))
    .map((file) => `/posters/${file}`);
  return found;
}
