'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';

import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';
import { authClient } from '@/lib/auth-client';
import { safeNext } from '@/lib/safe-next';

import styles from './AuthForm.module.css';

const FAILED = 'Something went wrong. Try again.';
const noop = () => () => {};
/** False in the server HTML and until hydration, so the form can't be submitted before onSubmit exists. */
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const hydrated = useHydrated();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email'));
    const password = String(f.get('password'));
    setBusy(true);
    setError('');
    let message = '';
    try {
      const { error } =
        mode === 'signup'
          ? await authClient.signUp.email({ name: String(f.get('name')), email, password })
          : await authClient.signIn.email({ email, password });
      if (error) message = error.message || FAILED;
    } catch {
      message = FAILED;
    }
    // Stays busy on success, so the button can't be pressed again while the next page loads
    if (message) {
      setBusy(false);
      return setError(message);
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form className={forms.form} method="post" onSubmit={onSubmit}>
      {mode === 'signup' && (
        <label>
          Name
          <input name="name" autoComplete="name" placeholder="Alex Mercer" required />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          minLength={8}
          placeholder="At least 8 characters"
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          required
        />
      </label>
      {error && (
        <p role="alert" className={forms.error}>
          {error}
        </p>
      )}
      <button className={`${buttons.btn} ${styles.submit}`} disabled={busy || !hydrated}>
        {busy
          ? mode === 'signup'
            ? 'Creating account...'
            : 'Signing in...'
          : mode === 'signup'
            ? 'Create account'
            : 'Sign in'}
      </button>
      <p className={styles.switch}>
        {mode === 'signup' ? (
          <>
            Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link>
          </>
        ) : (
          <>
            New to Varro? <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link>
          </>
        )}
      </p>
    </form>
  );
}
