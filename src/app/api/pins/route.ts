import { z } from 'zod';

import { json, preflight } from '@/lib/cors';
import { db } from '@/lib/db/client';
import { createPin } from '@/lib/pins';

const Body = z.object({
  serverId: z.string().trim().min(1).max(64),
  serverName: z.string().trim().min(1).max(100),
  /** Where the server's Varro app lives, so Sign in with Varro can return there */
  appUrl: z
    .url({ protocol: /^https?$/ })
    .max(500)
    .optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success)
      return json({ error: 'serverId and serverName are required; appUrl must be an http(s) address' }, 400);
    const { serverId, serverName, appUrl } = parsed.data;
    const pin = await createPin(db, serverId, serverName, undefined, appUrl);
    return json({ id: pin.id, code: pin.code, expiresAt: pin.expiresAt.toISOString() }, 201);
  } catch {
    return json({ error: 'Server error' }, 500);
  }
}

export const OPTIONS = preflight;
