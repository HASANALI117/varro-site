import Image from 'next/image';
import Link from 'next/link';

import loungeArt from '@/assets/art/lounge.jpg';
import logo from '@/assets/brand/icon-transparent.png';

import styles from './AuthShell.module.css';

interface AuthShellProps {
  mode: 'login' | 'signup';
  children: React.ReactNode;
}

const COPY = {
  login: {
    title: 'Sign in',
    subtitle: 'Manage your plan, receipts and linked home servers from one place.',
    artTitle: ['Your cinema.', 'Always on.'],
  },
  signup: {
    title: 'Create an account',
    subtitle: 'Link your home server in seconds and unlock remote streaming everywhere.',
    artTitle: ['One account.', 'Every screen.'],
  },
} as const;

/** A page of its own (data-auth hides the site nav): the Varro logo over a photo on the left, the form on the right. */
export default function AuthShell({ mode, children }: AuthShellProps) {
  const c = COPY[mode];

  return (
    <main data-auth>
      <div className={styles.shell}>
        <Link className={styles.logo} href="/" aria-label="Varro home">
          <Image src={logo} alt="" width={34} height={34} />
          <span>Varro</span>
        </Link>

        <aside className={styles.showcase} aria-hidden="true">
          <Image src={loungeArt} alt="" fill priority sizes="(max-width: 860px) 100vw, 50vw" />
          <div className={styles['showcase-scrim']} />
          <p className={styles['showcase-heading']}>
            {c.artTitle[0]}
            <br />
            {c.artTitle[1]}
          </p>
        </aside>

        <section className={styles['form-panel']} aria-labelledby="authTitle">
          <h1 id="authTitle">{c.title}</h1>
          <p className={styles.subtitle}>{c.subtitle}</p>
          {children}
        </section>
      </div>
    </main>
  );
}
