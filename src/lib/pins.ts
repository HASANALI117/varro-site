import { and, eq, gt, isNull } from 'drizzle-orm';

import type { Db } from './db/client';
import { pin, server } from './db/schema';

/** 32 letters and digits without I, O, 0 and 1, so codes read aloud cleanly. 256 % 32 === 0, so no bias. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const PIN_TTL_MS = 10 * 60 * 1000;

export const makeCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => ALPHABET[b % 32]).join('');

const openPin = (code: string, now: Date) =>
  and(eq(pin.code, code), isNull(pin.claimedAt), gt(pin.expiresAt, now));

/** Starts linking a home server. no rate limit; the 10-minute expiry bounds guessing. */
export async function createPin(db: Db, serverId: string, serverName: string, now = new Date()) {
  let code = makeCode();
  // Codes must be unique among open PINs; with ~1M codes a clash is rare, so a few retries suffice
  for (let i = 0; i < 5 && (await db.query.pin.findFirst({ where: openPin(code, now) })); i++)
    code = makeCode();
  const row = {
    id: crypto.randomUUID(),
    code,
    serverId,
    serverName,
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

/** Links the PIN's server to the user. A server belongs to one account; claiming again moves it. */
export async function claimPin(db: Db, code: string, userId: string, now = new Date()) {
  const row = await db.query.pin.findFirst({ where: openPin(code.trim().toUpperCase(), now) });
  if (!row) return null;
  await db.transaction(async (tx) => {
    await tx.update(pin).set({ claimedBy: userId, claimedAt: now }).where(eq(pin.id, row.id));
    await tx
      .insert(server)
      .values({ id: row.serverId, userId, name: row.serverName, linkedAt: now })
      .onConflictDoUpdate({ target: server.id, set: { userId, name: row.serverName, linkedAt: now } });
  });
  return { serverName: row.serverName };
}
