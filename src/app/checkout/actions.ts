'use server';
import { db } from '@/lib/db/client';
import { requireUser } from '@/lib/session';
import { Order, subscribe } from '@/lib/subscriptions';

export type PayState = { receipt?: string; error?: string };

export async function pay(_prev: PayState, form: FormData): Promise<PayState> {
  const user = await requireUser('/account');
  const order = Order.safeParse({ product: form.get('product'), billing: form.get('billing') });
  if (!order.success) return { error: 'That plan does not exist.' };
  try {
    const sub = await subscribe(db, user.id, order.data.product, order.data.billing);
    return { receipt: sub.receipt };
  } catch {
    return { error: 'That plan does not exist.' };
  }
}
