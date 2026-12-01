import type { Metadata } from 'next';
import { Suspense } from 'react';

import AuthForm from '@/components/auth/AuthForm';
import forms from '@/components/ui/forms.module.css';

export const metadata: Metadata = { title: 'Create an account' };

export default function SignupPage() {
  return (
    <main className={forms.page}>
      <p className="eyebrow">Varro account</p>
      <h1>Create an account</h1>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </main>
  );
}
