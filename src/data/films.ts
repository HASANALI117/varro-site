/**
 * The films on the homepage's library wall and in the app mock-ups, when real posters have been fetched
 * (`npm run posters`, see the README). Edit freely: the script looks each one up on TMDB by title and year.
 */
export const FILMS: [title: string, year: number][] = [
  ['Inception', 2010],
  ['Interstellar', 2014],
  ['Spider-Man: Into the Spider-Verse', 2018],
  ['Dune', 2021],
  ['La La Land', 2016],
  ['Spirited Away', 2001],
  ['Coco', 2017],
  ['The Dark Knight', 2008],
  ['Blade Runner 2049', 2017],
  ['Mad Max: Fury Road', 2015],
  ['The Grand Budapest Hotel', 2014],
  ['Your Name.', 2016],
  ['Inside Out', 2015],
  ['WALL-E', 2008],
  ['Up', 2009],
  ['Toy Story', 1995],
  ['Finding Nemo', 2003],
  ['The Lion King', 1994],
  ['Ratatouille', 2007],
  ['How to Train Your Dragon', 2010],
  ['The Incredibles', 2004],
  ['Moana', 2016],
  ['Zootopia', 2016],
  ['Big Hero 6', 2014],
  ['The Matrix', 1999],
  ['Jurassic Park', 1993],
  ['Back to the Future', 1985],
  ['Star Wars', 1977],
  ['The Lord of the Rings: The Fellowship of the Ring', 2001],
  ["Harry Potter and the Philosopher's Stone", 2001],
  ['Avatar', 2009],
  ['Gladiator', 2000],
  ['The Shawshank Redemption', 1994],
  ['Forrest Gump', 1994],
  ['The Truman Show', 1998],
  ['Whiplash', 2014],
  ['Parasite', 2019],
  ['Everything Everywhere All at Once', 2022],
  ['Oppenheimer', 2023],
  ['Top Gun: Maverick', 2022],
  ['The Martian', 2015],
  ['Gravity', 2013],
  ['Arrival', 2016],
  ['Drive', 2011],
  ['Baby Driver', 2017],
  ['Knives Out', 2019],
  ['The Social Network', 2010],
  ['Guardians of the Galaxy', 2014],
  ['Black Panther', 2018],
  ['Avengers: Endgame', 2019],
  ['Pirates of the Caribbean: The Curse of the Black Pearl', 2003],
  ['Life of Pi', 2012],
  ['The Secret Life of Walter Mitty', 2013],
  ['Paddington 2', 2017],
  ['Soul', 2020],
  ['Luca', 2021],
];

/** `count` real posters, going round the list again if it is shorter; none if there are too few. */
export function pickPosters(all: string[], count: number): string[] {
  if (all.length < 24) return []; // a wall that repeats the same few posters looks worse than the made-up ones
  return Array.from({ length: count }, (_, i) => all[i % all.length]);
}

/** File name of a film's poster in public/posters. */
export const posterFile = (title: string, year: number) =>
  `${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}-${year}.jpg`;

/**
 * The film the app mock-ups feature, over its TMDB backdrop (fetched with the posters). Genre and running time
 * as TMDB lists them.
 */
export const FEATURED = { title: 'La La Land', year: 2016, genre: 'Romance', runtime: '2h 9m' };

/** File name of a film's backdrop in public/posters; the underscore keeps it apart from every poster's. */
export const backdropFile = (title: string, year: number) => `backdrop_${posterFile(title, year)}`;
