import { z } from 'zod';

import { json, preflight } from '@/lib/cors';
import { db } from '@/lib/db/client';
import { createPin } from '@/lib/pins';

const Body = z.object({ serverId: z.string().min(1).max(64), serverName: z.string().min(1).max(100) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'serverId and serverName are required' }, 400);
  const pin = await createPin(db, parsed.data.serverId, parsed.data.serverName);
  return json({ id: pin.id, code: pin.code, expiresAt: pin.expiresAt.toISOString() }, 201);
}

export const OPTIONS = preflight;
