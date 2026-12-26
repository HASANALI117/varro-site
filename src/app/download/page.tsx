import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import backupArt from '@/assets/art/backup.jpg';
import remoteArt from '@/assets/art/remote.jpg';
import studioArt from '@/assets/art/studio.jpg';
import buttons from '@/components/ui/buttons.module.css';

import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Download',
  description: 'Download Varro Server for Windows and stream your personal media library on every screen.',
};

const SERVER_SETUP =
  process.env.NEXT_PUBLIC_SERVER_DOWNLOAD_URL ??
  'https://github.com/HASANALI117/varro-site/releases/latest/download/Varro-Setup.exe';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:8096/web/';

const INCLUDED = [
  'Automatic poster artwork and metadata matching',
  'Unlimited libraries and family profiles',
  'Local web app on port 8096 out of the box',
];

const STEPS = [
  {
    title: 'Install and launch',
    body: 'Run Varro-Setup.exe and follow the installer. Varro starts in the tray and opens in your browser, with everything it needs included.',
  },
  {
    title: 'Add your libraries',
    body: 'Point Varro to your movies, shows, music and home videos. Posters, cast details and playback progress populate automatically.',
  },
  {
    title: 'Stream or upgrade',
    body: 'Watch free on every device at home, or link your Varro account with a 4-letter code to unlock Remote and Pass features.',
  },
];

const DEVICES = ['Smart TV', 'iPhone & iPad', 'Android', 'Desktop Web'];

export default function DownloadPage() {
  return (
    <main className={styles.page}>
      <section className={`bleed ${styles.hero}`} aria-labelledby="downloadTitle">
        <Image
          className={styles['hero-bg']}
          src={studioArt}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="100vw"
        />
        <div className={styles['hero-scrim']} aria-hidden="true" />
        <div className={styles['hero-content']}>
          <h1 id="downloadTitle">Get Varro</h1>
          <p className={styles['hero-lead']}>
            Turn the computer at home into your personal streaming hub. Free forever on your home network,
            with instant upgrades whenever you travel.
          </p>
          <a className={`${buttons.btn} ${styles['hero-cta']}`} href={SERVER_SETUP}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Download for Windows
          </a>
          <p className={styles.meta}>Windows 10 / 11 (64-bit) · Free at home forever</p>
          <p className={styles.already}>
            Already running Varro?{' '}
            <Link className={buttons.link} href="/link">
              Link an existing server &rarr;
            </Link>
          </p>
        </div>
      </section>

      <section className={styles.split} aria-labelledby="serverTitle">
        <div className={styles.art}>
          <Image src={backupArt} alt="" fill placeholder="blur" sizes="(max-width: 900px) 100vw, 560px" />
        </div>
        <div className={styles.copy}>
          <h2 id="serverTitle">Varro Server for Windows</h2>
          <p className={styles.lead}>
            Runs quietly on the PC that holds your films, shows and home videos. Install it once and it starts
            by itself whenever you sign in.
          </p>
          <ul className={styles.included}>
            {INCLUDED.map((item) => (
              <li key={item}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.steps} aria-labelledby="setupTitle">
        <h2 id="setupTitle">Up and streaming in minutes</h2>
        <ol>
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className={styles['step-num']} aria-hidden="true">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.split} ${styles['split-flip']}`} aria-labelledby="screensTitle">
        <div className={styles.art}>
          <Image src={remoteArt} alt="" fill placeholder="blur" sizes="(max-width: 900px) 100vw, 560px" />
        </div>
        <div className={styles.copy}>
          <h2 id="screensTitle">Phones, tablets and TVs</h2>
          <p className={styles.lead}>
            Open Varro straight in the browser on any device at home using the address your server shows at
            startup, such as <code>http://living-room:8096</code>.
          </p>
          <ul className={styles.devices} aria-label="Supported devices">
            {DEVICES.map((device) => (
              <li key={device}>{device}</li>
            ))}
          </ul>
          <p className={styles.note}>
            Zero app-store setup required today. Dedicated native mobile and TV apps are in development.
          </p>
          <div className={styles.actions}>
            <a className={`${buttons.btn} ${buttons['btn-secondary']}`} href={APP_URL}>
              Open Varro
            </a>
            <Link className={buttons.link} href="/#plans">
              Compare plans &rarr;
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
