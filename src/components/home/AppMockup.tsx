import { pickPosters } from '@/data/films';
import { posters } from '@/data/posters';
import { filmPosters } from '@/lib/films';

import styles from './AppMockup.module.css';
import Poster from './Poster';

// The same seed gives every device the same library
const ROW = posters(5, 7);

/** The Varro app home screen, sized from the device screen it sits in. */
export default function AppMockup({ device }: { device: 'tv' | 'laptop' | 'tablet' | 'phone' }) {
  const real = pickPosters(filmPosters(), ROW.length);
  return (
    <div className={`${styles.ui} ${styles[device] ?? ''}`}>
      <div className={styles['ui-top']}>
        <i className={styles['ui-v']} />
        <b>Varro</b>
        <span />
        <span />
        <span />
        <i className={styles['ui-me']} />
      </div>
      <div className={styles['ui-feature']}>
        <div>
          <b>Neon Tide</b>
          <span className={styles['ui-play']}>Play</span>
        </div>
      </div>
      <p className={styles['ui-label']}>Continue watching</p>
      <div className={styles['ui-row']}>
        {ROW.map((poster, i) => (
          <Poster key={i} {...poster} image={real[i]} />
        ))}
      </div>
    </div>
  );
}
