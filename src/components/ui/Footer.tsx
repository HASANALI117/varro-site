import { pickPosters } from '@/data/films';
import { filmPosters } from '@/lib/films';

import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        Varro is a personal media server for Varro at , built on the open-source Jellyfin media
        server. Checkout is a demo: no real payments are taken.
      </p>
      {/* the notice TMDB asks for, whenever its posters are on the homepage */}
      {pickPosters(filmPosters(), 1).length > 0 && (
        <p>
          Film posters and images come from TMDB and belong to their owners. This product uses the TMDB API
          but is not endorsed or certified by TMDB.
        </p>
      )}
    </footer>
  );
}
