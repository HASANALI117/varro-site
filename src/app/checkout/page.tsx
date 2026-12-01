import type { Metadata } from 'next';
import Link from 'next/link';

import CheckoutForm from '@/components/checkout/CheckoutForm';
import buttons from '@/components/ui/buttons.module.css';
import forms from '@/components/ui/forms.module.css';
import { bhd, PERIOD, priceOf, productName } from '@/data/products';
import { requireUser } from '@/lib/session';
import { Order } from '@/lib/subscriptions';

export const metadata: Metadata = { title: 'Checkout' };

const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '');

export default async function CheckoutPage({ searchParams }: PageProps<'/checkout'>) {
  const sp = await searchParams;
  const query = { product: one(sp.product), billing: one(sp.billing) };
  const user = await requireUser(`/checkout?${new URLSearchParams(query)}`);
  const order = Order.safeParse(query);
  const price = order.success ? priceOf(order.data.product, order.data.billing) : undefined;

  if (!order.success || price === undefined)
    return (
      <main className={forms.page}>
        <p className="eyebrow">Checkout</p>
        <h1>No such plan</h1>
        <p className="muted">That plan does not exist.</p>
        <Link className={buttons.btn} href="/#plans">
          See plans
        </Link>
      </main>
    );

  const { product, billing } = order.data;
  return (
    <main className={forms.page}>
      <p className="eyebrow">Checkout</p>
      <h1>Your order</h1>
      <section className={forms.panel}>
        <p className={forms.notice}>Demo mode: no real payment is taken.</p>
        <p className={forms.label}>Order</p>
        <p className={forms.row}>
          <strong>
            {productName(product)}, {billing}
          </strong>
          <span>{bhd(price)}</span>
        </p>
        <p className="muted">{PERIOD[billing]}</p>
        <p className={forms.label}>Account</p>
        <p>{user.email}</p>
        <p className={forms.label}>Payment method</p>
        <p>Demo card ending 4242</p>
      </section>
      <CheckoutForm product={product} billing={billing} priceText={bhd(price)} />
    </main>
  );
}
