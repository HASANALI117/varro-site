import { expect, test } from 'vitest';

import { backdropFile, FEATURED, FILMS, pickPosters, posterFile } from '@/data/films';

test('every film gets its own, plain file name, and the backdrop never takes one', () => {
  const names = FILMS.map(([title, year]) => posterFile(title, year));
  expect(new Set(names).size).toBe(names.length);
  for (const name of names) expect(name).toMatch(/^[a-z0-9-]+\.jpg$/);
  expect(backdropFile(FEATURED.title, FEATURED.year)).not.toMatch(/^[a-z0-9-]+\.jpg$/);
});

test('real posters are used only when there are enough, and go round the list', () => {
  expect(pickPosters(['a', 'b'], 4)).toEqual([]);
  const all = Array.from({ length: 24 }, (_, i) => `p${i}`);
  expect(pickPosters(all, 26).slice(22)).toEqual(['p22', 'p23', 'p0', 'p1']);
});
