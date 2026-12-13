'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useActionState } from 'react';

import { pay } from '@/app/checkout/actions';
import passHorizon from '@/assets/art/pass-horizon.jpg';
import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';

import styles from './CheckoutForm.module.css';

interface CheckoutFormProps {
  product: string;
  productName: string;
  featured: boolean;
  billing: string;
  priceText: string;
  periodText: string;
  noteText: string;
  features: string[];
  userName: string;
  userEmail: string;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function CheckoutForm(props: CheckoutFormProps) {
  const [state, action, pending] = useActionState(pay, {});
  const initial = props.userName.trim().charAt(0).toUpperCase() || props.userEmail.charAt(0).toUpperCase();

  if (state.receipt)
    return (
      <section className={styles.receipt} role="status">
        <div className={styles['receipt-icon']} aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4.2 4.2L19 7.5"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="eyebrow">Active immediately</p>
        <h1>Payment successful</h1>
        <p className={styles['receipt-sub']}>
          {props.productName} ({props.billing}) is now active on your Varro account and every linked server.
        </p>

        <dl className={styles['receipt-meta']}>
          <div>
            <dt>Plan</dt>
            <dd>
              {props.productName} &middot; {capitalize(props.billing)}
            </dd>
          </div>
          <div>
            <dt>Paid</dt>
            <dd>{props.priceText}</dd>
          </div>
          <div>
            <dt>Receipt</dt>
            <dd>
              <code className={styles.code}>{state.receipt}</code>
            </dd>
          </div>
        </dl>

        <div className={styles['receipt-actions']}>
          <Link className={buttons.btn} href="/account">
            Go to your account
          </Link>
          <Link className={`${buttons.btn} ${buttons['btn-secondary']}`} href="/link">
            Link a server
          </Link>
        </div>
      </section>
    );

  return (
    <>
      <div className={styles.head}>
        <div>
          <p className="eyebrow">Checkout</p>
          <h1>Complete your upgrade</h1>
        </div>
        <Link className={styles['back-link']} href="/#plans">
          &larr; Change plan
        </Link>
      </div>
      <div className={styles.grid}>
        <section className={`${styles.summary} ${props.featured ? styles['summary-featured'] : ''}`}>
          <div className={styles['summary-banner']}>
            {props.featured && (
              <Image src={passHorizon} alt="" fill sizes="(max-width: 860px) 100vw, 480px" />
            )}
            <div className={styles['summary-banner-inner']}>
              <div className={styles['summary-badges']}>
                <span className={styles.pill}>{capitalize(props.billing)}</span>
                {props.featured && (
                  <span className={`${styles.pill} ${styles['pill-pink']}`}>Best value</span>
                )}
              </div>
              <h2>{props.productName}</h2>
              <p className={styles['summary-price']}>{props.priceText}</p>
              <p className={styles['summary-period']}>
                {props.periodText} &middot; {props.noteText}
              </p>
            </div>
          </div>

          <div className={styles['summary-body']}>
            <p className={forms.label}>Included with this plan</p>
            <ul className={styles['feature-list']}>
              {props.features.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className={styles.totals}>
              <div className={forms.row}>
                <span className="muted">Subtotal</span>
                <span>{props.priceText}</span>
              </div>
              <div className={`${forms.row} ${styles['total-due']}`}>
                <strong>Total due today</strong>
                <strong>{props.priceText}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.payment}>
          <div className={styles['account-chip']}>
            <span className={styles.avatar} aria-hidden="true">
              {initial}
            </span>
            <div>
              <p className={styles['chip-label']}>Billing account</p>
              <p className={styles['chip-value']}>{props.userEmail}</p>
            </div>
          </div>

          <p className={forms.label}>Payment method</p>
          <div className={styles['card-preview']} aria-label="Saved Visa card ending 4242">
            <div className={styles['card-top']}>
              <span className={styles['card-chip']} aria-hidden="true" />
              <span className={styles['card-brand']}>VISA</span>
            </div>
            <p className={styles['card-number']}>
              &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4242
            </p>
            <div className={styles['card-bottom']}>
              <div>
                <span className={styles['card-meta-label']}>Cardholder</span>
                <span className={styles['card-meta-val']}>{props.userName}</span>
              </div>
              <div>
                <span className={styles['card-meta-label']}>Expires</span>
                <span className={styles['card-meta-val']}>08/29</span>
              </div>
            </div>
          </div>

          <form className={styles['pay-form']} action={action}>
            <input type="hidden" name="product" value={props.product} />
            <input type="hidden" name="billing" value={props.billing} />
            {state.error && (
              <p role="alert" className={forms.error}>
                {state.error}
              </p>
            )}
            <button className={`${buttons.btn} ${styles['pay-btn']}`} disabled={pending}>
              {pending ? 'Processing...' : `Pay ${props.priceText}`}
            </button>
            <p className={styles.reassurance}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4" y="11" width="16" height="9" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M8 11V7a4 4 0 118 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Instant activation &middot; Covers every profile on your linked server
            </p>
          </form>
        </section>
      </div>
    </>
  );
}
