import { expect, test } from 'vitest';

import { db } from '@/lib/db/client';
import { server } from '@/lib/db/schema';
import { activeSubscription, cancel, renewalDate, serverPlan, subscribe } from '@/lib/subscriptions';

import { addUser } from './helpers';

test('renewal dates follow the billing period', () => {
  const from = new Date('2026-01-15T10:00:00Z');
  expect(renewalDate('monthly', from)?.toISOString()).toBe('2026-02-15T10:00:00.000Z');
  expect(renewalDate('yearly', from)?.toISOString()).toBe('2027-01-15T10:00:00.000Z');
  expect(renewalDate('lifetime', from)).toBeNull();
});

test('a new subscription replaces the active one', async () => {
  const userId = await addUser();
  await subscribe(db, userId, 'remote', 'monthly');
  const pass = await subscribe(db, userId, 'pass', 'yearly');
  const active = await activeSubscription(db, userId);
  expect(active?.id).toBe(pass.id);
  expect(active?.product).toBe('pass');
  expect(active?.receipt).toMatch(/^VR-[A-Z0-9]{8}$/);
});

test('refuses prices that do not exist', async () => {
  const userId = await addUser();
  await expect(subscribe(db, userId, 'remote', 'lifetime')).rejects.toThrow('No such plan');
});

test('cancelling leaves no active subscription', async () => {
  const userId = await addUser();
  await subscribe(db, userId, 'pass', 'monthly');
  await cancel(db, userId);
  expect(await activeSubscription(db, userId)).toBeNull();
});

test('server plan: unlinked, linked without a plan, linked with Pass', async () => {
  const userId = await addUser();
  expect(await serverPlan(db, 'srv-unlinked')).toEqual({
    linked: false,
    product: null,
    billing: null,
    renewsAt: null,
  });

  await db.insert(server).values({ id: 'srv-1', userId, name: 'Living room', linkedAt: new Date() });
  expect((await serverPlan(db, 'srv-1')).product).toBeNull();

  await subscribe(db, userId, 'pass', 'lifetime');
  expect(await serverPlan(db, 'srv-1')).toEqual({
    linked: true,
    product: 'pass',
    billing: 'lifetime',
    renewsAt: null,
  });
});
