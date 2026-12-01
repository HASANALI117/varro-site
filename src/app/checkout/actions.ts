'use server';
import { revalidatePath } from 'next/cache';

import { priceOf } from '@/data/products';
import { db } from '@/lib/db/client';
import { requireUser } from '@/lib/session';
import { Order, subscribe } from '@/lib/subscriptions';

export type PayState = { receipt?: string; error?: string };

export async function pay(_prev: PayState, form: FormData): Promise<PayState> {
  const input = { product: String(form.get('product') ?? ''), billing: String(form.get('billing') ?? '') };
  const user = await requireUser(`/checkout?${new URLSearchParams(input)}`);
  const order = Order.safeParse(input);
  if (!order.success || priceOf(order.data.product, order.data.billing) === undefined)
    return { error: 'That plan does not exist.' };
  try {
    const sub = await subscribe(db, user.id, order.data.product, order.data.billing);
    revalidatePath('/account');
    return { receipt: sub.receipt };
  } catch (e) {
    console.error('Checkout failed', e);
    return { error: 'Payment failed, try again.' };
  }
}
