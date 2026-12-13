import Image from 'next/image';
import Link from 'next/link';

import logo from '@/assets/brand/icon-transparent.png';
import { pickPosters } from '@/data/films';
import { filmPosters } from '@/lib/films';

import styles from './Footer.module.css';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:8096/web/';

export default function Footer() {
  const hasRealPosters = pickPosters(filmPosters(), 1).length > 0;

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link className={styles.wordmark} href="/">
            <Image src={logo} alt="" width={30} height={30} />
            <span>Varro</span>
          </Link>
          <p className={styles.tagline}>
            Your movies, shows, music and home videos — streamed from your own server to every screen.
          </p>
          <p className={styles.platforms}>Windows &middot; Web &middot; Smart TV &middot; Mobile</p>
        </div>

        <nav className={styles.col} aria-label="Product">
          <h3>Product</h3>
          <Link href="/#features">Features</Link>
          <Link href="/#plans">Plans &amp; pricing</Link>
          <Link href="/download">Download server</Link>
          <Link href="/#faq">FAQ</Link>
        </nav>

        <nav className={styles.col} aria-label="Account">
          <h3>Account</h3>
          <Link href="/account">Your account</Link>
          <Link href="/link">Link a server</Link>
          <Link href="/login">Sign in</Link>
          <a href={APP_URL}>Open Varro</a>
        </nav>
      </div>

      <div className={styles.bottom}>
        <p>&copy; {new Date().getFullYear()} Varro. All rights reserved.</p>
        {hasRealPosters && (
          <p className={styles.tmdb}>
            Film posters and imagery provided by TMDB. Not endorsed or certified by TMDB.
          </p>
        )}
      </div>
    </footer>
  );
}
