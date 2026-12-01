'use client';
import Link from 'next/link';
import { useActionState } from 'react';

import { link } from '@/app/link/actions';
import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';

export default function LinkForm() {
  const [state, action, pending] = useActionState(link, {});

  if (state.linked)
    return (
      <section className={forms.panel} role="status">
        <h2>{state.linked} is now linked</h2>
        <p className="muted">Everyone on that server gets your plan&apos;s features.</p>
        <Link className={buttons.btn} href="/account">
          Go to your account
        </Link>
      </section>
    );

  return (
    <form className={forms.form} action={action}>
      <label>
        Code
        <input
          className={forms.code}
          name="code"
          maxLength={4}
          minLength={4}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
        />
      </label>
      {state.error && (
        <p role="alert" className={forms.error}>
          {state.error}
        </p>
      )}
      <button className={buttons.btn} disabled={pending}>
        Link server
      </button>
    </form>
  );
}
