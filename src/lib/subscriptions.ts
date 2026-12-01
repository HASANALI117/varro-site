import { and, eq } from 'drizzle-orm';
import { z } from 'zod';

import { type Billing, type PaidProduct, priceOf } from '@/data/products';

import type { Db } from './db/client';
import { server, subscription } from './db/schema';

/** A plan someone can buy, from a checkout link or form. Remote has no lifetime price: check priceOf too. */
export const Order = z.object({
  product: z.enum(['pass', 'remote']),
  billing: z.enum(['monthly', 'yearly', 'lifetime']),
});

// month-end dates overflow (Jan 31 -> Mar 3), fine for the demo; clamp the day if it ever matters.
export function renewalDate(billing: Billing, from: Date): Date | null {
  if (billing === 'lifetime') return null;
  const next = new Date(from);
  if (billing === 'monthly') next.setUTCMonth(next.getUTCMonth() + 1);
  else next.setUTCFullYear(next.getUTCFullYear() + 1);
  return next;
}

const receiptNumber = () =>
  'VR-' +
  Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32],
  ).join('');

/** Demo checkout: no payment is taken. One active subscription per account; a new one replaces it. */
export async function subscribe(
  db: Db,
  userId: string,
  product: PaidProduct,
  billing: Billing,
  now = new Date(),
) {
  if (priceOf(product, billing) === undefined) throw new Error('No such plan');
  const row = {
    id: crypto.randomUUID(),
    userId,
    product,
    billing,
    status: 'active' as const,
    startedAt: now,
    renewsAt: renewalDate(billing, now),
    receipt: receiptNumber(),
  };
  // One atomic batch: no interleaving, and it leaves the connection free for concurrent calls.
  await db.batch([
    db
      .update(subscription)
      .set({ status: 'canceled' })
      .where(and(eq(subscription.userId, userId), eq(subscription.status, 'active'))),
    db.insert(subscription).values(row),
  ]);
  return row;
}

// Demo subscriptions auto-renew: they never lapse, and renewsAt is shown as stored.
export async function activeSubscription(db: Db, userId: string) {
  const row = await db.query.subscription.findFirst({
    where: and(eq(subscription.userId, userId), eq(subscription.status, 'active')),
  });
  return row ?? null;
}

export async function cancel(db: Db, userId: string) {
  await db
    .update(subscription)
    .set({ status: 'canceled' })
    .where(and(eq(subscription.userId, userId), eq(subscription.status, 'active')));
}

export interface ServerPlan {
  linked: boolean;
  product: PaidProduct | null;
  billing: Billing | null;
  renewsAt: string | null;
}

/** What a home server is entitled to: the active plan of the account it is linked to. */
export async function serverPlan(db: Db, serverId: string): Promise<ServerPlan> {
  const linked = await db.query.server.findFirst({ where: eq(server.id, serverId) });
  if (!linked) return { linked: false, product: null, billing: null, renewsAt: null };
  const sub = await activeSubscription(db, linked.userId);
  return {
    linked: true,
    product: sub?.product ?? null,
    billing: sub?.billing ?? null,
    renewsAt: sub?.renewsAt?.toISOString() ?? null,
  };
}
