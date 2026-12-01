import Image from 'next/image';
import Link from 'next/link';

import logo from '@/assets/brand/icon-transparent.png';
import { getUser } from '@/lib/session';

import buttons from './buttons.module.css';
import styles from './Nav.module.css';

/** Floats over the hero; <Motion /> hides it while scrolling down and makes it solid past the hero. */
export default async function Nav() {
  const user = await getUser();
  return (
    <header className={styles.nav} data-nav>
      <Link className={styles.brand} href="/" aria-label="Varro home">
        <Image src={logo} alt="" width={34} height={34} />
        <span>Varro</span>
      </Link>
      <nav className={styles['nav-links']} aria-label="Sections">
        <Link href="/#features">Features</Link>
        <Link href="/#plans">Plans</Link>
        <Link href="/#faq">FAQ</Link>
        <Link href="/download">Download</Link>
      </nav>
      <div className={styles['nav-account']}>
        {user ? (
          <Link className={styles['nav-user']} href="/account">
            {user.name}
          </Link>
        ) : (
          <Link className={`${buttons.link} ${styles['nav-user']}`} href="/login">
            Sign in
          </Link>
        )}
        <Link className={`${buttons.btn} ${buttons['btn-small']}`} href="/#plans">
          Get Varro Pass
        </Link>
      </div>
    </header>
  );
}
