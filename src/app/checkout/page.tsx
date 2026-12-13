import type { Metadata } from 'next';
import Link from 'next/link';

import CheckoutForm from '@/components/checkout/CheckoutForm';
import styles from '@/components/checkout/CheckoutForm.module.css';
import buttons from '@/components/ui/buttons.module.css';
import { bhd, NOTE, PERIOD, priceOf, PRODUCTS } from '@/data/products';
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
      <main className={styles['invalid-page']}>
        <div className={styles['invalid-card']}>
          <p className="eyebrow">Checkout</p>
          <h1>No such plan</h1>
          <p className="muted">That plan or billing option is not available. Choose a plan to continue.</p>
          <Link className={buttons.btn} href="/#plans">
            See plans
          </Link>
        </div>
      </main>
    );

  const { product, billing } = order.data;
  const plan = PRODUCTS.find((p) => p.id === product)!;
  const includedFeatures = plan.features.filter(([, included]) => included).map(([text]) => text);

  return (
    <main className={styles.page}>
      <CheckoutForm
        product={product}
        productName={plan.name}
        featured={Boolean(plan.featured)}
        billing={billing}
        priceText={bhd(price)}
        periodText={PERIOD[billing]}
        noteText={NOTE[billing]}
        features={includedFeatures}
        userName={user.name}
        userEmail={user.email}
      />
    </main>
  );
}
