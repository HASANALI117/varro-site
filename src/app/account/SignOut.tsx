'use client';
import { useRouter } from 'next/navigation';

import buttons from '@/components/ui/buttons.module.css';
import { authClient } from '@/lib/auth-client';

export default function SignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      className={`${buttons.btn} ${buttons['btn-ghost']}`}
      onClick={async () => {
        await authClient.signOut();
        router.push('/');
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
