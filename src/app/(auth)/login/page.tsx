import type { Metadata } from 'next';
import { Suspense } from 'react';

import AuthForm from '@/components/auth/AuthForm';
import forms from '@/components/ui/forms.module.css';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <main className={forms.page}>
      <p className="eyebrow">Varro account</p>
      <h1>Sign in</h1>
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </main>
  );
}
