'use server';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { invite, removeInvite } from '@/lib/access';
import { db } from '@/lib/db/client';
import { server } from '@/lib/db/schema';
import { requireUser } from '@/lib/session';
import { cancel } from '@/lib/subscriptions';

export async function cancelSubscription() {
  const user = await requireUser('/account');
  await cancel(db, user.id);
  revalidatePath('/account');
}

const ServerId = z.string().min(1).max(200);

export async function unlinkServer(serverId: unknown) {
  const user = await requireUser('/account');
  const id = ServerId.safeParse(serverId);
  if (!id.success) return;
  await db.delete(server).where(and(eq(server.id, id.data), eq(server.userId, user.id)));
  revalidatePath('/account');
}

export type InviteState = { error?: string; invited?: string };
const Email = z.email().max(200);

/** Invite form on a linked server: the person signs in to it with their own Varro account. */
export async function inviteToServer(
  serverId: string,
  _prev: InviteState,
  form: FormData,
): Promise<InviteState> {
  const user = await requireUser('/account');
  const id = ServerId.safeParse(serverId);
  const email = Email.safeParse(
    String(form.get('email') ?? '')
      .trim()
      .toLowerCase(),
  );
  if (!id.success || !email.success) return { error: 'Enter the email of their Varro account.' };
  const { error } = await invite(db, id.data, user.id, email.data);
  if (error) return { error };
  revalidatePath('/account');
  return { invited: email.data };
}

export async function removeFromServer(serverId: unknown, guestId: unknown) {
  const user = await requireUser('/account');
  const id = ServerId.safeParse(serverId);
  const guest = ServerId.safeParse(guestId);
  if (!id.success || !guest.success) return;
  await removeInvite(db, id.data, user.id, guest.data);
  revalidatePath('/account');
}
