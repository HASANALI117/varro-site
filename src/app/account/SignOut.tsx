'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import buttons from '@/components/ui/buttons.module.css';
import { authClient } from '@/lib/auth-client';

export default function SignOut() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className={`${buttons.btn} ${buttons['btn-ghost']}`}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await authClient.signOut();
          router.push('/');
          router.refresh();
        })
      }
    >
      {pending ? 'Signing out...' : 'Sign out'}
    </button>
  );
}
