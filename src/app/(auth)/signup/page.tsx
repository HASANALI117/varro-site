import type { Metadata } from 'next';
import { Suspense } from 'react';

import AuthForm from '@/components/auth/AuthForm';
import AuthShell from '@/components/auth/AuthShell';

export const metadata: Metadata = { title: 'Create an account' };

export default function SignupPage() {
  return (
    <AuthShell mode="signup">
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </AuthShell>
  );
}
