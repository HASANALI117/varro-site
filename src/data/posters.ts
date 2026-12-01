/** Made-up posters for the library wall and the app mock-ups (all titles original). */

export const TITLES: [title: string, runtime: string][] = [
  ['Neon Tide', '2h 04m'],
  ['Salt & Static', '1h 52m'],
  ['Sara turns 7', 'Home video'],
  ['Paper Planets', '1h 38m'],
  ['Coral Kings', 'Series'],
  ['Echo Harbour', '2h 11m'],
  ['Summer at Gran’s', 'Home video'],
  ['Velvet Highway', '1h 47m'],
  ['Glass Lagoon', 'Series'],
  ['Midnight Orchard', '1h 59m'],
  ['First steps', 'Home video'],
  ['The Quiet Signal', '2h 02m'],
  ['Kite Season', '1h 33m'],
  ['Afterglow Drive', 'Series'],
  ['Beach day', 'Home video'],
  ['Orchid Avenue', '1h 41m'],
];
export const SKIES: [string, string][] = [
  ['#21254c', '#df40bc'],
  ['#4061cc', '#ff609e'],
  ['#7954c7', '#ffb347'],
  ['#4b2f54', '#ff896e'],
  ['#0c0d1b', '#7954c7'],
  ['#ff609e', '#ffb347'],
];
export const MOTIFS = ['sun', 'stripes', 'palm', 'ring'] as const;

export interface PosterData {
  title: string;
  runtime: string;
  sky: [string, string];
  motif: (typeof MOTIFS)[number];
}

/** Seeded random numbers, so the art is the same on every visit and on server and client. */
export function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** `count` posters from one seed: each takes a title, a sky and a motif, in that order. */
export function posters(seed: number, count: number): PosterData[] {
  const rand = rng(seed);
  return Array.from({ length: count }, () => {
    const [title, runtime] = TITLES[Math.floor(rand() * TITLES.length)];
    const sky = SKIES[Math.floor(rand() * SKIES.length)];
    const motif = MOTIFS[Math.floor(rand() * MOTIFS.length)];
    return { title, runtime, sky, motif };
  });
}
