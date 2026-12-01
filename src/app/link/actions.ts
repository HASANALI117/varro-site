'use server';
import { revalidatePath } from 'next/cache';

import { db } from '@/lib/db/client';
import { claimPin } from '@/lib/pins';
import { requireUser } from '@/lib/session';

export type LinkState = { linked?: string; error?: string };

export async function link(_prev: LinkState, form: FormData): Promise<LinkState> {
  const user = await requireUser('/link');
  const result = await claimPin(db, String(form.get('code') ?? ''), user.id);
  if (!result) return { error: 'That code is wrong or has expired. Get a new one in the Varro app.' };
  revalidatePath('/account');
  return { linked: result.serverName };
}
