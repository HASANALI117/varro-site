import { eq } from 'drizzle-orm';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import passHorizon from '@/assets/art/pass-horizon.jpg';
import InviteForm from '@/components/account/InviteForm';
import buttons from '@/components/ui/buttons.module.css';
import SubmitButton from '@/components/ui/SubmitButton';
import { productName, PRODUCTS } from '@/data/products';
import { invitees } from '@/lib/access';
import { db } from '@/lib/db/client';
import { server } from '@/lib/db/schema';
import { requireUser } from '@/lib/session';
import { activeSubscription } from '@/lib/subscriptions';

import { cancelSubscription, removeFromServer, unlinkServer } from './actions';
import styles from './page.module.css';
import SignOut from './SignOut';

export const metadata: Metadata = { title: 'Your account' };

const longDate = (d: Date) => d.toLocaleDateString('en-GB', { dateStyle: 'long' });
const secondary = `${buttons.btn} ${buttons['btn-secondary']}`;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:8096/web/';

export default async function AccountPage() {
  const user = await requireUser('/account');
  const [sub, linked] = await Promise.all([
    activeSubscription(db, user.id),
    db.query.server.findMany({ where: eq(server.userId, user.id) }),
  ]);
  const servers = await Promise.all(linked.map(async (s) => ({ ...s, guests: await invitees(db, s.id) })));

  const initial = user.name.trim().charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase();
  const activePlan = PRODUCTS.find((p) => p.id === (sub?.product ?? 'free'))!;
  const includedFeatures = activePlan.features.filter(([, on]) => on).map(([text]) => text);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.identity}>
          <span className={styles.avatar} aria-hidden="true">
            {initial}
          </span>
          <div>
            <p className="eyebrow">Varro account</p>
            <h1>Your account</h1>
            <p className={styles.email}>Signed in as {user.email}</p>
          </div>
        </div>
        <div className={styles['header-actions']}>
          <SignOut />
        </div>
      </header>

      <div className={styles.grid}>
        <section
          className={`${styles.card} ${sub?.product === 'pass' ? styles['card-pass'] : ''} ${
            sub?.product === 'remote' ? styles['card-remote'] : ''
          }`}
        >
          {sub?.product === 'pass' && (
            <div className={styles['plan-art']} aria-hidden="true">
              <Image src={passHorizon} alt="" fill sizes="(max-width: 860px) 100vw, 520px" />
            </div>
          )}
          <div className={styles['card-inner']}>
            <div className={styles['card-head']}>
              <h2>Your plan</h2>
              <span className={sub ? `${styles.badge} ${styles['badge-active']}` : styles.badge}>
                {sub ? 'Active' : 'Free tier'}
              </span>
            </div>

            {sub ? (
              <>
                <p className={styles['plan-status']}>
                  You are on {productName(sub.product)} ({sub.billing}).
                </p>

                <dl className={styles.meta}>
                  <div>
                    <dt>Renews</dt>
                    <dd>{sub.renewsAt ? longDate(sub.renewsAt) : 'Never expires'}</dd>
                  </div>
                  <div>
                    <dt>Receipt</dt>
                    <dd>
                      <code className={styles.receipt}>{sub.receipt}</code>
                    </dd>
                  </div>
                  <div>
                    <dt>Coverage</dt>
                    <dd>Every profile on your linked servers</dd>
                  </div>
                </dl>

                <div className={styles['plan-actions']}>
                  <Link className={buttons.btn} href="/#plans">
                    Change plan
                  </Link>
                  <form action={cancelSubscription}>
                    <SubmitButton className={secondary} pendingText="Cancelling...">
                      Cancel subscription
                    </SubmitButton>
                  </form>
                </div>
              </>
            ) : (
              <>
                <p className={styles['plan-status']}>You are on Varro Free.</p>
                <p className="muted">
                  Unlimited streaming on your home network is included. Upgrade anytime for remote access,
                  offline downloads, parental controls and automatic backup.
                </p>
                <ul className={styles.perks}>
                  {includedFeatures.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link className={buttons.btn} href="/#plans">
                  See plans
                </Link>
              </>
            )}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles['card-inner']}>
            <div className={styles['card-head']}>
              <div className={styles['servers-title']}>
                <h2>Linked servers</h2>
                <span className={styles.count}>{servers.length}</span>
              </div>
              <Link className={`${buttons.btn} ${buttons['btn-small']}`} href="/link">
                Link a server
              </Link>
            </div>

            {servers.length ? (
              <>
                <ul className={styles['server-list']}>
                  {servers.map((s) => (
                    <li key={s.id} className={styles['server-item']}>
                      <div className={styles['server-row']}>
                        <div className={styles['server-info']}>
                          <span className={styles['server-dot']} aria-hidden="true" />
                          <div>
                            <strong>{s.name}</strong>
                            <span className="muted">Linked {longDate(s.linkedAt)}</span>
                          </div>
                        </div>
                        <form action={unlinkServer.bind(null, s.id)}>
                          <SubmitButton
                            className={`${secondary} ${buttons['btn-small']}`}
                            pendingText="Unlinking..."
                          >
                            Unlink
                          </SubmitButton>
                        </form>
                      </div>
                      <div className={styles.access} aria-label={`People with access to ${s.name}`}>
                        <p className={styles['access-title']}>People with access</p>
                        <ul className={styles['guest-list']}>
                          <li>
                            <span>You (owner, administrator)</span>
                          </li>
                          {s.guests.map((g) => (
                            <li key={g.id}>
                              <span>
                                {g.name} <span className="muted">{g.email}</span>
                              </span>
                              <form action={removeFromServer.bind(null, s.id, g.id)}>
                                <SubmitButton
                                  className={`${buttons.link} ${styles.remove}`}
                                  pendingText="Removing..."
                                >
                                  Remove
                                </SubmitButton>
                              </form>
                            </li>
                          ))}
                        </ul>
                        <InviteForm serverId={s.id} serverName={s.name} />
                      </div>
                    </li>
                  ))}
                </ul>
                <p className={styles['server-foot']}>
                  Every profile on a linked server receives your active plan automatically. People you invite
                  sign in to it with their own Varro account.
                </p>
              </>
            ) : (
              <div className={styles.empty}>
                <div className={styles['empty-icon']} aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="4" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <rect x="3" y="13" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="7" cy="7.5" r="1" fill="currentColor" />
                    <circle cx="7" cy="16.5" r="1" fill="currentColor" />
                  </svg>
                </div>
                <p className="muted">
                  No servers linked yet. In the Varro app, open Dashboard › Varro account to get a code, then
                  enter it at <Link href="/link">/link</Link>.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className={styles.shortcuts} aria-label="Quick links">
        <Link className={styles.shortcut} href="/download">
          <span>Download Varro Server</span>
          <small className="muted">Get the Windows x64 server package</small>
        </Link>
        <Link className={styles.shortcut} href="/link">
          <span>Pair a home server</span>
          <small className="muted">Enter a 4-letter code from Dashboard</small>
        </Link>
        <a className={styles.shortcut} href={APP_URL}>
          <span>Open Varro App</span>
          <small className="muted">Launch your local web library</small>
        </a>
      </section>
    </main>
  );
}
