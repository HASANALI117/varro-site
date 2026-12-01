'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/lib/db/client';
import { claimPin } from '@/lib/pins';
import { requireUser } from '@/lib/session';

export type LinkState = { linked?: string; error?: string };

const WRONG = 'That code is wrong or has expired. Get a new one in the Varro app.';
/** Four letters or digits; spaces are dropped, so a pasted "AB CD" works. */
const Code = z
  .string()
  .transform((s) => s.replace(/\s/g, ''))
  .pipe(z.string().regex(/^[a-z0-9]{4}$/i));

export async function link(_prev: LinkState, form: FormData): Promise<LinkState> {
  const user = await requireUser('/link');
  const code = Code.safeParse(form.get('code'));
  if (!code.success) return { error: WRONG };
  try {
    const result = await claimPin(db, code.data, user.id);
    if (!result) return { error: WRONG };
    revalidatePath('/account');
    return { linked: result.serverName };
  } catch (e) {
    console.error('Linking failed', e);
    return { error: 'Could not link the server. Try again.' };
  }
}
