import { and, eq, gt, isNull } from 'drizzle-orm';

import type { Db } from './db/client';
import { pin, server, share } from './db/schema';

/** 32 letters and digits without I, O, 0 and 1, so codes read aloud cleanly. 256 % 32 === 0, so no bias. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const PIN_TTL_MS = 10 * 60 * 1000;

export const makeCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => ALPHABET[b % 32]).join('');

const openPin = (code: string, now: Date) =>
  and(eq(pin.code, code), isNull(pin.claimedAt), gt(pin.expiresAt, now));

/**
 * Starts linking a home server. appUrl is where its Varro app lives, for Sign in with Varro.
 * no rate limit; the 10-minute expiry bounds guessing.
 */
export async function createPin(
  db: Db,
  serverId: string,
  serverName: string,
  now = new Date(),
  appUrl: string | null = null,
) {
  let code = makeCode();
  // Codes must be unique among open PINs; with ~1M codes a clash is rare, so a few retries suffice
  for (let i = 0; i < 5 && (await db.query.pin.findFirst({ where: openPin(code, now) })); i++)
    code = makeCode();
  if (await db.query.pin.findFirst({ where: openPin(code, now) }))
    throw new Error('Could not find a free PIN code');
  const row = {
    id: crypto.randomUUID(),
    code,
    serverId,
    serverName,
    appUrl,
    expiresAt: new Date(now.getTime() + PIN_TTL_MS),
  };
  await db.insert(pin).values(row);
  return { id: row.id, code: row.code, expiresAt: row.expiresAt };
}

export async function pinStatus(db: Db, id: string, now = new Date()) {
  const row = await db.query.pin.findFirst({ where: eq(pin.id, id) });
  if (!row) return null;
  if (row.claimedAt) return 'linked' as const;
  return row.expiresAt <= now ? ('expired' as const) : ('pending' as const);
}

/**
 * Which account claimed a PIN, for the server that made it. The server's Varro plugin records this account as
 * the server's owner, so linking the server from elsewhere cannot make someone else its administrator.
 */
export async function pinClaim(db: Db, id: string) {
  const row = await db.query.pin.findFirst({ where: eq(pin.id, id) });
  return row?.claimedBy ? { serverId: row.serverId, accountId: row.claimedBy } : null;
}

/**
 * Links the PIN's server to the user. A server belongs to one account; claiming again moves it, and the
 * old owner's invites go with the old owner.
 */
export async function claimPin(db: Db, code: string, userId: string, now = new Date()) {
  const row = await db.query.pin.findFirst({ where: openPin(code.trim().toUpperCase(), now) });
  if (!row) return null;
  const won = await db.transaction(async (tx) => {
    const claimed = await tx
      .update(pin)
      .set({ claimedBy: userId, claimedAt: now })
      .where(and(eq(pin.id, row.id), isNull(pin.claimedAt)))
      .returning({ id: pin.id });
    if (claimed.length === 0) return false;
    const before = await tx.query.server.findFirst({ where: eq(server.id, row.serverId) });
    if (before && before.userId !== userId) await tx.delete(share).where(eq(share.serverId, row.serverId));
    const linked = { userId, name: row.serverName, linkedAt: now, appUrl: row.appUrl };
    await tx
      .insert(server)
      .values({ id: row.serverId, ...linked })
      .onConflictDoUpdate({ target: server.id, set: linked });
    return true;
  });
  if (!won) return null;
  return { serverName: row.serverName };
}
