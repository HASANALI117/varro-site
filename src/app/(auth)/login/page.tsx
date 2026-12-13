import type { Metadata } from 'next';
import { Suspense } from 'react';

import AuthForm from '@/components/auth/AuthForm';
import AuthShell from '@/components/auth/AuthShell';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <AuthShell mode="login">
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </AuthShell>
  );
}
