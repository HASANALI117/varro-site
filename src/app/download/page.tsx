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

const SERVER_ZIP =
  process.env.NEXT_PUBLIC_SERVER_DOWNLOAD_URL ??
  'https://github.com/HASANALI117/varro-site/releases/latest/download/Varro-Server-win-x64.zip';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:8096/web/';

const STEPS = [
  {
    num: '01',
    title: 'Unzip and launch',
    body: 'Extract Varro-Server-win-x64.zip anywhere on your PC and open Varro.cmd. Everything runs self-contained with zero extra runtimes.',
  },
  {
    num: '02',
    title: 'Add your libraries',
    body: 'Point Varro to your movies, shows, music and home videos. Posters, cast details and playback progress populate automatically.',
  },
  {
    num: '03',
    title: 'Stream or upgrade',
    body: 'Watch free on every device at home, or link your Varro account with a 4-letter code to unlock Remote and Pass features.',
  },
];

export default function DownloadPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="downloadTitle">
        <Image
          className={styles['hero-bg']}
          src={studioArt}
          alt=""
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1200px"
        />
        <div className={styles['hero-scrim']} aria-hidden="true" />
        <div className={styles['hero-content']}>
          <p className="eyebrow">Download</p>
          <h1 id="downloadTitle">Get Varro</h1>
          <p className={styles['hero-lead']}>
            Turn the computer at home into your personal streaming hub. Free forever on your home network,
            with instant upgrades whenever you travel.
          </p>
          <div className="actions">
            <a className={buttons.btn} href={SERVER_ZIP}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
            <Link className={`${buttons.btn} ${buttons['btn-ghost']}`} href="/link">
              Link an existing server
            </Link>
          </div>
          <ul className={styles.specs} aria-label="System highlights">
            <li>Windows 10 / 11 (64-bit)</li>
            <li>Self-contained ZIP</li>
            <li>Free at home forever</li>
          </ul>
        </div>
      </section>

      <div className={styles.grid}>
        <section className={`${styles.card} ${styles['card-featured']}`}>
          <div className={styles['card-art']}>
            <Image src={backupArt} alt="" fill sizes="(max-width: 900px) 100vw, 580px" />
            <span className={styles['card-pill']}>Home Server</span>
          </div>
          <div className={styles['card-body']}>
            <h2>Varro Server for Windows</h2>
            <p className="muted">
              Runs quietly on the PC that holds your films, shows and home videos. Unzip it and open{' '}
              <code>Varro.cmd</code> — no database setup or .NET installer needed.
            </p>
            <ul className={styles['check-list']}>
              <li>Automatic poster artwork and metadata matching</li>
              <li>Unlimited libraries and family profiles</li>
              <li>Local web app on port 8096 out of the box</li>
            </ul>
            <a className={buttons.btn} href={SERVER_ZIP}>
              Download for Windows
            </a>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles['card-art']}>
            <Image src={remoteArt} alt="" fill sizes="(max-width: 900px) 100vw, 580px" />
            <span className={`${styles['card-pill']} ${styles['card-pill-dark']}`}>Every Screen</span>
          </div>
          <div className={`${styles['card-body']} ${styles['card-body-art']}`}>
            <h2>Phones, tablets and TVs</h2>
            <p className="muted">
              Open Varro straight in the browser on any device at home using the address your server shows at
              startup, such as <code>http://living-room:8096</code>.
            </p>
            <div className={styles.devices} aria-label="Supported devices">
              <span>Smart TV Browser</span>
              <span>iOS Safari</span>
              <span>Android Chrome</span>
              <span>Desktop Web</span>
            </div>
            <p className={styles.note}>
              Zero app-store setup required today. Dedicated native mobile and TV apps are in development.
            </p>
            <div className={styles['card-actions']}>
              <a className={`${buttons.btn} ${buttons['btn-secondary']}`} href={APP_URL}>
                Open Varro
              </a>
              <Link className={buttons.link} href="/#plans">
                Compare plans &rarr;
              </Link>
            </div>
          </div>
        </section>
      </div>

      <section className={styles.steps} aria-labelledby="setupTitle">
        <div className={styles['steps-head']}>
          <p className="eyebrow">Quick start</p>
          <h2 id="setupTitle">Up and streaming in minutes</h2>
        </div>
        <ol className={styles['steps-grid']}>
          {STEPS.map((step) => (
            <li key={step.num} className={styles['step-card']}>
              <span className={styles['step-num']}>{step.num}</span>
              <h3>{step.title}</h3>
              <p className="muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
