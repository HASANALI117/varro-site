import Image from 'next/image';

import { FEATURED, pickPosters } from '@/data/films';
import { posters } from '@/data/posters';
import { featuredBackdrop, filmPosters } from '@/lib/films';

import styles from './AppMockup.module.css';
import Poster from './Poster';

// The same seed gives every device the same library
const ROW = posters(5, 7);

/** The Varro app home screen, sized from the device screen it sits in. */
export default function AppMockup({ device }: { device: 'tv' | 'laptop' | 'tablet' | 'phone' }) {
  const real = pickPosters(filmPosters(), ROW.length);
  // a real featured film only alongside the real posters, so the TMDB credit in the footer covers it too
  const backdrop = real.length ? featuredBackdrop() : undefined;
  return (
    <div className={`${styles.ui} ${styles[device] ?? ''}`}>
      <div className={styles['ui-top']}>
        <i className={styles['ui-v']} />
        <b>Varro</b>
        <span className={styles.on}>Home</span>
        <span>Movies</span>
        <span>Shows</span>
        <i className={styles['ui-me']} />
      </div>
      <div className={styles['ui-feature']}>
        {backdrop && <Image src={backdrop} alt="" fill sizes="(max-width: 700px) 100vw, 80vw" />}
        <div>
          <b>{backdrop ? FEATURED.title : 'Neon Tide'}</b>
          {backdrop && (
            <small>
              {FEATURED.year} &middot; {FEATURED.genre} &middot; {FEATURED.runtime}
            </small>
          )}
          <span className={styles['ui-play']}>&#9654; Play</span>
        </div>
      </div>
      <p className={styles['ui-label']}>Continue watching</p>
      <div className={styles['ui-row']}>
        {ROW.map((poster, i) => (
          <div key={i} className={styles['ui-card']}>
            <Poster {...poster} image={real[i]} />
            {i < 3 && (
              <span className={styles['ui-progress']}>
                <i style={{ width: `${[68, 34, 82][i]}%` }} />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
