import { eq } from 'drizzle-orm';
import type { Metadata } from 'next';
import Link from 'next/link';

import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';
import SubmitButton from '@/components/ui/SubmitButton';
import { productName } from '@/data/products';
import { db } from '@/lib/db/client';
import { server } from '@/lib/db/schema';
import { requireUser } from '@/lib/session';
import { activeSubscription } from '@/lib/subscriptions';

import { cancelSubscription, unlinkServer } from './actions';
import SignOut from './SignOut';

export const metadata: Metadata = { title: 'Your account' };

const longDate = (d: Date) => d.toLocaleDateString('en-GB', { dateStyle: 'long' });
const secondary = `${buttons.btn} ${buttons['btn-secondary']}`;

export default async function AccountPage() {
  const user = await requireUser('/account');
  const [sub, servers] = await Promise.all([
    activeSubscription(db, user.id),
    db.query.server.findMany({ where: eq(server.userId, user.id) }),
  ]);

  return (
    <main className={forms.page}>
      <p className="eyebrow">Varro account</p>
      <h1>Your account</h1>
      <p className="muted">Signed in as {user.email}</p>

      <section className={forms.panel}>
        <h2>Your plan</h2>
        {sub ? (
          <>
            <p>
              You are on {productName(sub.product)} ({sub.billing}).
            </p>
            <p className={forms.row}>
              <span className="muted">Renews</span>
              <span>{sub.renewsAt ? longDate(sub.renewsAt) : 'Never expires'}</span>
            </p>
            <p className={forms.row}>
              <span className="muted">Receipt</span>
              <span>{sub.receipt}</span>
            </p>
            <form action={cancelSubscription}>
              <SubmitButton className={secondary} pendingText="Cancelling...">
                Cancel subscription
              </SubmitButton>
            </form>
          </>
        ) : (
          <>
            <p>You are on Varro Free.</p>
            <Link className={buttons.btn} href="/#plans">
              See plans
            </Link>
          </>
        )}
      </section>

      <section className={forms.panel}>
        <h2>Linked servers</h2>
        {servers.length ? (
          <ul className={forms.list}>
            {servers.map((s) => (
              <li key={s.id}>
                <div>
                  <strong>{s.name}</strong>
                  <span className="muted">Linked {longDate(s.linkedAt)}</span>
                </div>
                <form action={unlinkServer.bind(null, s.id)}>
                  <SubmitButton className={`${secondary} ${buttons['btn-small']}`} pendingText="Unlinking...">
                    Unlink
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">
            No servers linked yet. In the Varro app, open Dashboard › Varro account to get a code, then enter
            it at <Link href="/link">/link</Link>.
          </p>
        )}
      </section>

      <SignOut />
    </main>
  );
}
