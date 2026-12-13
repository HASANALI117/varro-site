import { z } from 'zod';

import { redeemSignInCode } from '@/lib/access';
import { json, preflight } from '@/lib/cors';
import { db } from '@/lib/db/client';

const Body = z.object({ code: z.string().min(1).max(200) });

/** The server's Varro plugin swaps a code from /authorize for the account and its role on that server. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: 'A sign-in code is required.' }, 400);
    const result = await redeemSignInCode(db, (await params).id, parsed.data.code);
    if (result === 'invalid')
      return json({ error: 'This sign-in link has expired or was already used. Start again.' }, 400);
    if (result === 'no-access')
      return json(
        { error: 'Your Varro account no longer has access to this server. Ask the owner to invite you.' },
        403,
      );
    return json(result);
  } catch {
    return json({ error: 'Server error' }, 500);
  }
}

export const OPTIONS = preflight;
