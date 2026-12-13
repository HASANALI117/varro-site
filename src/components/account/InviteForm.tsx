'use client';
import { useActionState } from 'react';

import { inviteToServer, type InviteState } from '@/app/account/actions';
import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';

import styles from './InviteForm.module.css';

export default function InviteForm({ serverId, serverName }: { serverId: string; serverName: string }) {
  const [state, action, pending] = useActionState<InviteState, FormData>(
    inviteToServer.bind(null, serverId),
    {},
  );
  return (
    <form className={styles.form} action={action}>
      <input
        className={styles.field}
        name="email"
        type="email"
        required
        aria-label={`Email to invite to ${serverName}`}
        placeholder="Their Varro account email"
      />
      <button className={`${buttons.btn} ${buttons['btn-small']}`} disabled={pending}>
        {pending ? 'Inviting...' : 'Invite'}
      </button>
      {state.error && (
        <p className={`${forms.error} ${styles.message}`} role="alert">
          {state.error}
        </p>
      )}
      {state.invited && (
        <p className={`muted ${styles.message}`} role="status">
          Invited {state.invited}. They can now use Sign in with Varro on this server.
        </p>
      )}
    </form>
  );
}
