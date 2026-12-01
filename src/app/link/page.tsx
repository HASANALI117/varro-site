import type { Metadata } from 'next';

import LinkForm from '@/components/link/LinkForm';
import forms from '@/components/ui/forms.module.css';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Link a server' };

export default async function LinkPage() {
  await requireUser('/link');
  return (
    <main className={forms.page}>
      <p className="eyebrow">Varro account</p>
      <h1>Link a server</h1>
      <p className="muted">
        In the Varro app, open Dashboard › Varro account and enter the four-letter code it shows.
      </p>
      <LinkForm />
    </main>
  );
}
