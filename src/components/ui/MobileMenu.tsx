'use client';
import Link from 'next/link';
import { useState } from 'react';

import buttons from './buttons.module.css';
import styles from './Nav.module.css';

export default function MobileMenu({ userName }: { userName: string | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className={styles['mobile-wrap']}>
      <button
        type="button"
        className={styles['menu-btn']}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={open ? `${styles.bars} ${styles['bars-open']}` : styles.bars} aria-hidden="true" />
      </button>

      {open && (
        <div id="mobile-nav-panel" className={styles['mobile-panel']}>
          <nav className={styles['mobile-links']} aria-label="Mobile navigation">
            <Link href="/#features" onClick={close}>
              Features
            </Link>
            <Link href="/#plans" onClick={close}>
              Plans
            </Link>
            <Link href="/#faq" onClick={close}>
              FAQ
            </Link>
            <Link href="/download" onClick={close}>
              Download
            </Link>
            <Link href="/link" onClick={close}>
              Link a server
            </Link>
          </nav>
          <div className={styles['mobile-actions']}>
            {userName ? (
              <Link className={`${buttons.btn} ${buttons['btn-secondary']}`} href="/account" onClick={close}>
                {userName} &middot; Account
              </Link>
            ) : (
              <Link className={`${buttons.btn} ${buttons['btn-secondary']}`} href="/login" onClick={close}>
                Sign in
              </Link>
            )}
            <Link className={buttons.btn} href="/#plans" onClick={close}>
              Get Varro Pass
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
