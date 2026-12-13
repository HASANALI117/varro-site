import Image from 'next/image';

import loungeArt from '@/assets/art/lounge.jpg';
import logo from '@/assets/brand/icon-transparent.png';

import styles from './AuthShell.module.css';

interface AuthShellProps {
  mode: 'login' | 'signup';
  children: React.ReactNode;
}

const COPY = {
  login: {
    eyebrow: 'Varro account',
    title: 'Sign in',
    subtitle: 'Manage your plan, receipts and linked home servers from one place.',
    artTitle: ['Your cinema.', 'Always on.'],
  },
  signup: {
    eyebrow: 'Varro account',
    title: 'Create an account',
    subtitle: 'Link your home server in seconds and unlock remote streaming everywhere.',
    artTitle: ['One account.', 'Every screen.'],
  },
} as const;

export default function AuthShell({ mode, children }: AuthShellProps) {
  const c = COPY[mode];

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <aside className={styles.showcase} aria-hidden="true">
          <Image src={loungeArt} alt="" fill priority sizes="(max-width: 860px) 100vw, 480px" />
          <div className={styles['showcase-scrim']} />
          <div className={styles['showcase-inner']}>
            <div className={styles['showcase-brand']}>
              <Image src={logo} alt="" width={30} height={30} />
              <span>Varro</span>
            </div>
            <div className={styles['showcase-copy']}>
              <p className={styles['showcase-heading']}>
                {c.artTitle[0]}
                <br />
                {c.artTitle[1]}
              </p>
              <ul className={styles.perks}>
                <li>Free unlimited streaming on your home network</li>
                <li>Pair your server with a 4-letter code</li>
                <li>One Pass covers every profile in your household</li>
              </ul>
            </div>
          </div>
        </aside>

        <section className={styles['form-panel']} aria-labelledby="authTitle">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1 id="authTitle">{c.title}</h1>
          <p className={styles.subtitle}>{c.subtitle}</p>
          {children}
        </section>
      </div>
    </main>
  );
}
