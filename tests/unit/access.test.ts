import { eq } from 'drizzle-orm';
import { expect, test } from 'vitest';

import { GET as getPin } from '@/app/api/pins/[id]/route';
import { POST as postPin } from '@/app/api/pins/route';
import { POST as redeem } from '@/app/api/servers/[id]/sign-in/route';
import {
  accessRole,
  createSignInCode,
  invite,
  invitees,
  redeemSignInCode,
  removeInvite,
  SIGN_IN_CODE_TTL_MS,
} from '@/lib/access';
import { db } from '@/lib/db/client';
import { server, share, signInCode, user } from '@/lib/db/schema';
import { claimPin, createPin } from '@/lib/pins';

import { addUser } from './helpers';

const email = (id: string) => `${id}@example.test`;

async function linkedServer(ownerId: string, serverId = `srv-${crypto.randomUUID()}`) {
  const pin = await createPin(db, serverId, 'Living room', undefined, 'http://home.test:8096/web/');
  await claimPin(db, pin.code, ownerId);
  return serverId;
}

test('owner and invitees have access; strangers and unlinked servers do not', async () => {
  const [owner, guest, stranger] = [await addUser(), await addUser(), await addUser()];
  const srv = await linkedServer(owner);
  expect(await invite(db, srv, owner, email(guest).toUpperCase())).toEqual({ error: null });

  expect(await accessRole(db, srv, owner)).toBe('owner');
  expect(await accessRole(db, srv, guest)).toBe('member');
  expect(await accessRole(db, srv, stranger)).toBeNull();
  expect(await accessRole(db, 'srv-unlinked', owner)).toBeNull();
  expect((await db.query.server.findFirst({ where: eq(server.id, srv) }))?.appUrl).toBe(
    'http://home.test:8096/web/',
  );
});

test('invites: existing accounts only, not the owner, not twice, only by the owner', async () => {
  const [owner, guest, other] = [await addUser(), await addUser(), await addUser()];
  const srv = await linkedServer(owner);

  expect((await invite(db, srv, owner, 'nobody@example.test')).error).toMatch(/No Varro account/);
  expect((await invite(db, srv, owner, email(owner))).error).toMatch(/your own account/);
  expect((await invite(db, srv, other, email(guest))).error).toMatch(/not linked to your account/);

  await invite(db, srv, owner, email(guest));
  await invite(db, srv, owner, email(guest));
  expect(await invitees(db, srv)).toEqual([{ id: guest, name: guest, email: email(guest) }]);

  await removeInvite(db, srv, other, guest); // not theirs to remove
  expect(await accessRole(db, srv, guest)).toBe('member');
  await removeInvite(db, srv, owner, guest);
  expect(await accessRole(db, srv, guest)).toBeNull();
});

test('a sign-in code works once, for its own server, within 2 minutes', async () => {
  const [owner, guest] = [await addUser(), await addUser()];
  const srv = await linkedServer(owner);
  const other = await linkedServer(owner);
  await invite(db, srv, owner, email(guest));

  const code = await createSignInCode(db, srv, guest);
  expect(code).toMatch(/^[\w-]{43}$/);
  expect(await db.query.signInCode.findFirst({ where: eq(signInCode.codeHash, code) })).toBeUndefined();
  expect(await redeemSignInCode(db, other, code)).toBe('invalid');
  expect(await redeemSignInCode(db, srv, code)).toEqual({
    userId: guest,
    name: guest,
    email: email(guest),
    role: 'member',
    ownerId: owner,
  });
  expect(await redeemSignInCode(db, srv, code)).toBe('invalid');

  const old = await createSignInCode(db, srv, owner, new Date(Date.now() - SIGN_IN_CODE_TTL_MS - 1));
  expect(await redeemSignInCode(db, srv, old)).toBe('invalid');
  expect(await redeemSignInCode(db, srv, 'not-a-code')).toBe('invalid');
});

test('a code made before the invite was removed is refused', async () => {
  const [owner, guest] = [await addUser(), await addUser()];
  const srv = await linkedServer(owner);
  await invite(db, srv, owner, email(guest));
  const code = await createSignInCode(db, srv, guest);
  await removeInvite(db, srv, owner, guest);
  expect(await redeemSignInCode(db, srv, code)).toBe('no-access');
});

test('linking to another account drops the old invites; unlinking drops invites and codes', async () => {
  const [owner, guest, buyer] = [await addUser(), await addUser(), await addUser()];
  const srv = await linkedServer(owner);
  await invite(db, srv, owner, email(guest));

  await linkedServer(owner, srv); // same owner again keeps them
  expect(await accessRole(db, srv, guest)).toBe('member');
  await linkedServer(buyer, srv);
  expect(await accessRole(db, srv, guest)).toBeNull();
  expect(await accessRole(db, srv, owner)).toBeNull();

  await invite(db, srv, buyer, email(guest));
  await createSignInCode(db, srv, guest);
  await db.delete(server).where(eq(server.id, srv));
  expect(await db.query.share.findFirst({ where: eq(share.serverId, srv) })).toBeUndefined();
  expect(await db.query.signInCode.findFirst({ where: eq(signInCode.serverId, srv) })).toBeUndefined();

  // Deleting an account removes their invites too
  const srv2 = await linkedServer(owner);
  await invite(db, srv2, owner, email(guest));
  await db.delete(user).where(eq(user.id, guest));
  expect(await invitees(db, srv2)).toEqual([]);
});

const params = <T>(value: T) => ({ params: Promise.resolve(value) });
const post = (body: unknown) =>
  new Request('http://x', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });

test('POST /api/servers/:id/sign-in: 200 once, then 400; 403 without access; any origin', async () => {
  const [owner, guest] = [await addUser(), await addUser()];
  const srv = await linkedServer(owner);
  const code = await createSignInCode(db, srv, owner);

  const ok = await redeem(post({ code }), params({ id: srv }));
  expect(ok.status).toBe(200);
  expect(ok.headers.get('Access-Control-Allow-Origin')).toBe('*');
  expect(await ok.json()).toEqual({
    userId: owner,
    name: owner,
    email: email(owner),
    role: 'owner',
    ownerId: owner,
  });

  const again = await redeem(post({ code }), params({ id: srv }));
  expect(again.status).toBe(400);
  expect((await again.json()).error).toMatch(/expired or was already used/);

  expect((await redeem(post('{}'), params({ id: srv }))).status).toBe(400);

  await invite(db, srv, owner, email(guest));
  const guestCode = await createSignInCode(db, srv, guest);
  await removeInvite(db, srv, owner, guest);
  const refused = await redeem(post({ code: guestCode }), params({ id: srv }));
  expect(refused.status).toBe(403);
  expect((await refused.json()).error).toMatch(/Ask the owner to invite you/);
});

test('POST /api/pins takes an optional http(s) appUrl', async () => {
  const send = (appUrl?: string) => postPin(post({ serverId: 'srv-url', serverName: 'Den', appUrl }));
  expect((await send('http://192.168.1.5:8096/web/')).status).toBe(201);
  expect((await send()).status).toBe(201);
  expect((await send('javascript:alert(1)')).status).toBe(400);
  expect((await send('not a url')).status).toBe(400);
});

test('GET /api/pins/:id names the server and the account that claimed it, once linked', async () => {
  const owner = await addUser();
  const pin = await createPin(db, 'srv-claim', 'Den');
  const status = async () => (await getPin(new Request('http://x'), params({ id: pin.id }))).json();
  expect(await status()).toEqual({ status: 'pending' });
  await claimPin(db, pin.code, owner);
  expect(await status()).toEqual({ status: 'linked', serverId: 'srv-claim', accountId: owner });
});
