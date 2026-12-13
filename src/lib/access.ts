import { createHash, randomBytes } from 'node:crypto';

import { and, eq, gt, isNull } from 'drizzle-orm';

import type { Db } from './db/client';
import { server, share, signInCode, user } from './db/schema';

/** Who may sign in to a linked server: its owner, and the people they invited. */
export type Role = 'owner' | 'member';
export const SIGN_IN_CODE_TTL_MS = 2 * 60 * 1000;

/** Jellyfin server Ids (same limit as POST /api/pins), and the app's random state for /authorize. */
export const validServerId = (s: unknown): s is string =>
  typeof s === 'string' && s.length > 0 && s.length <= 64;
export const validState = (s: unknown): s is string => typeof s === 'string' && /^[\w-]{1,128}$/.test(s);

export async function accessRole(db: Db, serverId: string, userId: string): Promise<Role | null> {
  const linked = await db.query.server.findFirst({ where: eq(server.id, serverId) });
  if (!linked) return null;
  if (linked.userId === userId) return 'owner';
  const invited = await db.query.share.findFirst({
    where: and(eq(share.serverId, serverId), eq(share.userId, userId)),
  });
  return invited ? 'member' : null;
}

const owns = async (db: Db, serverId: string, ownerId: string) =>
  !!(await db.query.server.findFirst({ where: and(eq(server.id, serverId), eq(server.userId, ownerId)) }));

/** Lets the account with this email sign in to the owner's server. Inviting someone twice changes nothing. */
export async function invite(db: Db, serverId: string, ownerId: string, email: string, now = new Date()) {
  if (!(await owns(db, serverId, ownerId))) return { error: 'That server is not linked to your account.' };
  const guest = await db.query.user.findFirst({ where: eq(user.email, email.trim().toLowerCase()) });
  if (!guest) return { error: 'No Varro account uses that email. Ask them to create one first.' };
  if (guest.id === ownerId) return { error: 'That is your own account. You already have access.' };
  await db
    .insert(share)
    .values({ id: crypto.randomUUID(), serverId, userId: guest.id, createdAt: now })
    .onConflictDoNothing();
  return { error: null };
}

/** Stops the next sign-in; Jellyfin sessions they already have run until they sign out. */
export async function removeInvite(db: Db, serverId: string, ownerId: string, guestId: string) {
  if (!(await owns(db, serverId, ownerId))) return;
  await db.delete(share).where(and(eq(share.serverId, serverId), eq(share.userId, guestId)));
}

export const invitees = (db: Db, serverId: string) =>
  db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(share)
    .innerJoin(user, eq(share.userId, user.id))
    .where(eq(share.serverId, serverId))
    .orderBy(share.createdAt);

const hash = (code: string) => createHash('sha256').update(code).digest('hex');

/** A code for the app to hand to its server. Single use, 2 minutes. used and expired rows are never deleted. */
export async function createSignInCode(db: Db, serverId: string, userId: string, now = new Date()) {
  const code = randomBytes(32).toString('base64url');
  await db.insert(signInCode).values({
    id: crypto.randomUUID(),
    codeHash: hash(code),
    serverId,
    userId,
    expiresAt: new Date(now.getTime() + SIGN_IN_CODE_TTL_MS),
  });
  return code;
}

/** ownerId is the server's owner now; the server's plugin refuses sign-ins if it is not the owner it recorded. */
export type Redeemed = { userId: string; name: string; email: string; role: Role; ownerId: string };

/**
 * Uses up a code for the server it was made for. 'invalid' when it is wrong, used, expired or for another
 * server; 'no-access' when the account lost access after the code was made.
 */
export async function redeemSignInCode(
  db: Db,
  serverId: string,
  code: string,
  now = new Date(),
): Promise<Redeemed | 'invalid' | 'no-access'> {
  const [used] = await db
    .update(signInCode)
    .set({ usedAt: now })
    .where(
      and(
        eq(signInCode.codeHash, hash(code)),
        eq(signInCode.serverId, serverId),
        isNull(signInCode.usedAt),
        gt(signInCode.expiresAt, now),
      ),
    )
    .returning({ userId: signInCode.userId });
  if (!used) return 'invalid';
  const role = await accessRole(db, serverId, used.userId);
  const account = await db.query.user.findFirst({ where: eq(user.id, used.userId) });
  const linked = await db.query.server.findFirst({ where: eq(server.id, serverId) });
  if (!role || !account || !linked) return 'no-access';
  return { userId: account.id, name: account.name, email: account.email, role, ownerId: linked.userId };
}
