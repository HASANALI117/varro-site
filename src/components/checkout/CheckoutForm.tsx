'use client';
import Link from 'next/link';
import { useActionState } from 'react';

import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';
import { pay } from '@/app/checkout/actions';

export default function CheckoutForm(props: { product: string; billing: string; priceText: string }) {
  const [state, action, pending] = useActionState(pay, {});

  if (state.receipt)
    return (
      <section className={forms.panel} role="status">
        <h2>Payment successful</h2>
        <p className={forms.row}>
          <span>Paid</span>
          <span>{props.priceText}</span>
        </p>
        <p className={forms.row}>
          <span>Receipt</span>
          <span>{state.receipt}</span>
        </p>
        <Link className={buttons.btn} href="/account">
          Go to your account
        </Link>
      </section>
    );

  return (
    <form className={forms.form} action={action}>
      <input type="hidden" name="product" value={props.product} />
      <input type="hidden" name="billing" value={props.billing} />
      {state.error && (
        <p role="alert" className={forms.error}>
          {state.error}
        </p>
      )}
      <button className={buttons.btn} disabled={pending}>
        {pending ? 'Processing...' : `Pay ${props.priceText}`}
      </button>
    </form>
  );
}
