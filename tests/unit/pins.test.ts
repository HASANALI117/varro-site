import { expect, test } from 'vitest';

import { db } from '@/lib/db/client';
import { claimPin, createPin, makeCode, pinStatus } from '@/lib/pins';
import { serverPlan } from '@/lib/subscriptions';

import { addUser } from './helpers';

test('codes are 4 letters from the unambiguous alphabet', () => {
  for (let i = 0; i < 200; i++) expect(makeCode()).toMatch(/^[A-HJ-NP-Z2-9]{4}$/);
});

test('a claimed PIN links the server and reports linked', async () => {
  const userId = await addUser();
  const pin = await createPin(db, 'srv-a', 'Living room');
  expect(await pinStatus(db, pin.id)).toBe('pending');

  expect(await claimPin(db, pin.code.toLowerCase(), userId)).toEqual({ serverName: 'Living room' });
  expect(await pinStatus(db, pin.id)).toBe('linked');
  expect((await serverPlan(db, 'srv-a')).linked).toBe(true);
});

test('expired and unknown PINs cannot be claimed', async () => {
  const userId = await addUser();
  const past = new Date(Date.now() - 11 * 60 * 1000);
  const old = await createPin(db, 'srv-b', 'Old', past);
  expect(await pinStatus(db, old.id)).toBe('expired');
  expect(await claimPin(db, old.code, userId)).toBeNull();
  expect(await claimPin(db, 'ZZZZ', userId)).toBeNull();
  expect(await pinStatus(db, 'no-such-id')).toBeNull();
});

test('a PIN can be claimed only once, and relinking moves the server', async () => {
  const first = await addUser();
  const second = await addUser();
  const pin = await createPin(db, 'srv-c', 'Den');
  await claimPin(db, pin.code, first);
  expect(await claimPin(db, pin.code, second)).toBeNull();

  const again = await createPin(db, 'srv-c', 'Den');
  await claimPin(db, again.code, second);
  const row = await db.query.server.findFirst({ where: (s, { eq }) => eq(s.id, 'srv-c') });
  expect(row?.userId).toBe(second);
});
