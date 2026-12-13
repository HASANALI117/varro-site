import { eq } from 'drizzle-orm';
import type { Metadata } from 'next';
import Link from 'next/link';

import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';
import SubmitButton from '@/components/ui/SubmitButton';
import { accessRole, validServerId, validState } from '@/lib/access';
import { db } from '@/lib/db/client';
import { server } from '@/lib/db/schema';
import { requireUser } from '@/lib/session';

import { continueToServer } from './actions';
import { authorizePath } from './path';

export const metadata: Metadata = { title: 'Sign in with Varro' };

type Search = Promise<Record<string, string | string[] | undefined>>;

/** Sign in with Varro: the Varro app sends people here, and back with a one-time code. */
export default async function AuthorizePage({ searchParams }: { searchParams: Search }) {
  const { server: serverId, state } = await searchParams;
  if (!validServerId(serverId) || !validState(state))
    return <Refusal title="This sign-in link is broken">Start again from the Varro app.</Refusal>;

  const user = await requireUser(authorizePath(serverId, state));
  const linked = await db.query.server.findFirst({ where: eq(server.id, serverId) });
  if (!linked)
    return (
      <Refusal title="This server is not linked">
        Its owner can link it to their Varro account in the Varro app, under Dashboard › Varro account.
      </Refusal>
    );

  const role = await accessRole(db, serverId, user.id);
  if (!role)
    return (
      <Refusal title="No access to this server">
        Your account ({user.email}) is not invited to this server. Ask the owner to invite you.
      </Refusal>
    );
  if (!linked.appUrl)
    return (
      <Refusal title={`${linked.name} needs linking again`}>
        {role === 'owner'
          ? 'Link it again from Dashboard › Varro account in the Varro app, then sign in.'
          : 'Ask its owner to link it again from Dashboard › Varro account in the Varro app.'}
      </Refusal>
    );

  return (
    <main className={forms.page}>
      <p className="eyebrow">Sign in with Varro</p>
      <h1>Sign in to {linked.name}</h1>
      <section className={forms.panel}>
        <p>
          You are signed in to Varro as <strong>{user.email}</strong>
          {role === 'owner' ? ', the owner of this server.' : ', invited by the owner.'}
        </p>
        <p className="muted">You will go back to the Varro app at {new URL(linked.appUrl).host}.</p>
        <form action={continueToServer.bind(null, serverId, state)}>
          <SubmitButton className={buttons.btn} pendingText="Signing in...">
            Continue
          </SubmitButton>
        </form>
      </section>
    </main>
  );
}

function Refusal(props: { title: string; children: React.ReactNode }) {
  return (
    <main className={forms.page}>
      <p className="eyebrow">Sign in with Varro</p>
      <h1>{props.title}</h1>
      <section className={forms.panel}>
        <p>{props.children}</p>
        <Link className={`${buttons.btn} ${buttons['btn-secondary']}`} href="/account">
          Go to your account
        </Link>
      </section>
    </main>
  );
}
