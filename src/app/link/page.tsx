import type { Metadata } from 'next';
import Image from 'next/image';

import backupArt from '@/assets/art/backup.jpg';
import LinkForm from '@/components/link/LinkForm';
import { requireUser } from '@/lib/session';

import styles from './page.module.css';

export const metadata: Metadata = { title: 'Link a server' };

export default async function LinkPage() {
  await requireUser('/link');
  return (
    <main className={styles.page}>
      <div className={styles.grid}>
        <section className={styles['form-card']} aria-labelledby="linkTitle">
          <p className="eyebrow">Varro account</p>
          <h1 id="linkTitle">Link a server</h1>
          <p className="muted">
            In the Varro app, open Dashboard › Varro account and enter the four-letter code it shows.
          </p>
          <LinkForm />
        </section>

        <aside className={styles['guide-card']}>
          <div className={styles['guide-art']}>
            <Image src={backupArt} alt="" fill priority sizes="(max-width: 860px) 100vw, 440px" />
            <span className={styles['guide-badge']}>4-letter pairing</span>
          </div>
          <div className={styles['guide-body']}>
            <h2>Where to find your code</h2>
            <ol className={styles.steps}>
              <li>
                <strong>Open your home server</strong>
                <span className="muted">Sign in to Varro as the server administrator.</span>
              </li>
              <li>
                <strong>Go to Dashboard &rsaquo; Varro account</strong>
                <span className="muted">Click Link this server to generate a pairing code.</span>
              </li>
              <li>
                <strong>Enter the code here</strong>
                <span className="muted">Codes stay valid for 10 minutes and activate instantly.</span>
              </li>
            </ol>
            <p className={styles['guide-foot']}>
              One Varro account covers every profile and screen on your linked server.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
