'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import buttons from '@/components/ui/buttons.module.css';
import { bhd, type Billing, NOTE, PERIOD, type Product, PRODUCTS } from '@/data/products';

import styles from './Plans.module.css';

const BILLINGS: [Billing, string][] = [
  ['monthly', 'Monthly'],
  ['yearly', 'Yearly'],
];

// `in` is added to [data-reveal] elements outside React, so their className must stay static.
/** The billing period switch and the three plan cards it prices. */
export default function BillingSwitch() {
  const [billing, setBilling] = useState<Billing>('monthly');
  const plans = useRef<HTMLDivElement>(null);
  // Where the cards are a carousel (phones and tablets), start on the main plan, in the middle
  useEffect(() => {
    const row = plans.current;
    const main = row?.querySelector<HTMLElement>('[data-featured]');
    if (row && main && row.scrollWidth > row.clientWidth)
      row.scrollLeft = main.offsetLeft + main.offsetWidth / 2 - row.clientWidth / 2;
  }, []);
  return (
    <>
      <div className={styles.billing} data-reveal role="group" aria-label="Billing period">
        {BILLINGS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={billing === id} onClick={() => setBilling(id)}>
            <span>{label}</span>
            {id === 'yearly' && <em className={styles.save}>Save 17%</em>}
          </button>
        ))}
      </div>
      <div ref={plans} className={styles.plans} data-reveal="group">
        {PRODUCTS.map((p) => (
          <PlanCard key={p.id} product={p} billing={billing} />
        ))}
      </div>
    </>
  );
}

function PlanCard({ product: p, billing }: { product: Product; billing: Billing }) {
  const price = p.prices[billing];
  const btn = `${buttons.btn} ${styles['plan-btn']}`;
  let priceText: string;
  let periodText: string;
  let button;

  if (p.id === 'free') {
    priceText = 'Free';
    periodText = 'At home, forever';
    button = (
      <Link className={`${btn} ${buttons['btn-secondary']}`} href="/download">
        Download Varro
      </Link>
    );
  } else {
    priceText = bhd(price);
    periodText = `${PERIOD[billing]} · ${NOTE[billing]}`;
    button = (
      <Link
        className={p.featured ? btn : `${btn} ${buttons['btn-secondary']}`}
        href={`/checkout?product=${p.id}&billing=${billing}`}
      >
        Get {p.name}
      </Link>
    );
  }

  return (
    <article
      className={p.featured ? `${styles.plan} ${styles.featured}` : styles.plan}
      data-plan={p.id}
      data-featured={p.featured || undefined}
    >
      <div className={styles['plan-head']}>
        <h3>{p.name}</h3>
        {p.featured && <span className={styles.badge}>Best value</span>}
      </div>
      {/* keyed by the text: a new price is a new element, which plays its arrival */}
      <p key={priceText} className={styles.price}>
        {priceText}
      </p>
      <p key={periodText} className={styles.period}>
        {periodText}
      </p>
      <ul>
        {p.features.map(([text, included]) => (
          <li key={text} className={included ? undefined : styles.off}>
            {text}
          </li>
        ))}
      </ul>
      {button}
    </article>
  );
}
