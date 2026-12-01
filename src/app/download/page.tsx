import type { Metadata } from 'next';

import buttons from '@/components/ui/buttons.module.css';

import styles from './page.module.css';

export const metadata: Metadata = { title: 'Download' };

const SERVER_ZIP =
  process.env.NEXT_PUBLIC_SERVER_DOWNLOAD_URL ??
  'https://github.com/HASANALI117/varro-site/releases/latest/download/Varro-Server-win-x64.zip';

export default function DownloadPage() {
  return (
    <main className={styles.page}>
      <p className="eyebrow">Download</p>
      <h1>Get Varro</h1>
      <div className={styles.grid}>
        <section className={styles.card}>
          <h2>Varro Server for Windows</h2>
          <p className="muted">
            Runs on the computer that holds your films and shows. Unzip it and open <code>Varro.cmd</code>.
            Windows 10 or 11, 64-bit.
          </p>
          <a className={buttons.btn} href={SERVER_ZIP}>
            Download for Windows
          </a>
        </section>
        <section className={styles.card}>
          <h2>Phones, tablets and TVs</h2>
          <p className="muted">
            Open Varro in the browser on any device at home: the address your server shows when it starts,
            such as <code>http://living-room:8096</code>. Apps for phones and TVs are not available yet.
          </p>
        </section>
      </div>
    </main>
  );
}
