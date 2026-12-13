'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';

import { link } from '@/app/link/actions';
import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';

import styles from './LinkForm.module.css';

export default function LinkForm() {
  const [state, action, pending] = useActionState(link, {});
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);

  if (state.linked)
    return (
      <section className={styles.success} role="status">
        <div className={styles['success-icon']} aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4.2 4.2L19 7.5"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2>{state.linked} is now linked</h2>
        <p className="muted">Everyone on that server gets your plan&apos;s features.</p>
        <div className={styles['success-actions']}>
          <Link className={buttons.btn} href="/account">
            Go to your account
          </Link>
        </div>
      </section>
    );

  const activeSlot = Math.min(code.length, 3);

  return (
    <form className={styles.form} action={action}>
      <label className={styles.label} htmlFor="pin-code">
        Code
      </label>

      <div className={styles['code-shell']}>
        <div className={styles.slots} aria-hidden="true">
          {[0, 1, 2, 3].map((idx) => {
            const char = code[idx] ?? '';
            const isCurrent = focused && idx === activeSlot;
            return (
              <span
                key={idx}
                className={`${styles.slot} ${char ? styles['slot-filled'] : ''} ${
                  isCurrent ? styles['slot-active'] : ''
                }`}
              >
                {char}
              </span>
            );
          })}
        </div>

        <input
          id="pin-code"
          className={styles['code-input']}
          name="code"
          value={code}
          // Room for a pasted "AB CD"; spaces are dropped as you type or paste
          maxLength={9}
          minLength={4}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const cleaned = e.currentTarget.value.replace(/\s/g, '').toUpperCase().slice(0, 4);
            setCode(cleaned);
          }}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
        />
      </div>

      {state.error && (
        <p role="alert" className={forms.error}>
          {state.error}
        </p>
      )}
      <button className={`${buttons.btn} ${styles.submit}`} disabled={pending}>
        {pending ? 'Linking...' : 'Link server'}
      </button>
    </form>
  );
}
