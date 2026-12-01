import { pickPosters } from '@/data/films';
import { posters } from '@/data/posters';
import { filmPosters } from '@/lib/films';

import styles from './Library.module.css';
import Poster from './Poster';

// Eight columns of six posters
const WALL = posters(7, 48);

/** Library wall: tilted posters, columns drifting in opposite directions; it leans a little towards the mouse. */
export default function Library() {
  const real = pickPosters(filmPosters(), WALL.length);
  return (
    <section className={`${styles.library} bleed`} data-scene="pass" data-tilt aria-labelledby="libraryTitle">
      <div className={styles.wall} aria-hidden="true">
        {Array.from({ length: 8 }, (_, c) => (
          <div key={c} className={styles['wall-col']}>
            {WALL.slice(c * 6, c * 6 + 6).map((poster, r) => (
              <Poster key={r} {...poster} image={real[c * 6 + r]} />
            ))}
          </div>
        ))}
      </div>
      <div className={styles['library-copy']}>
        <p className="eyebrow" data-reveal>
          Your library
        </p>
        <h2 id="libraryTitle" data-reveal>
          Every film you own.
          <br />
          One library.
        </h2>
        <p className="lead" data-reveal>
          Varro finds the posters and details for your movies, shows and music, and keeps the home videos
          right next to them.
        </p>
      </div>
    </section>
  );
}
