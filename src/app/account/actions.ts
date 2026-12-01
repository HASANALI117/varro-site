'use server';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/lib/db/client';
import { server } from '@/lib/db/schema';
import { requireUser } from '@/lib/session';
import { cancel } from '@/lib/subscriptions';

export async function cancelSubscription() {
  const user = await requireUser('/account');
  await cancel(db, user.id);
  revalidatePath('/account');
}

export async function unlinkServer(serverId: string) {
  const user = await requireUser('/account');
  await db.delete(server).where(and(eq(server.id, serverId), eq(server.userId, user.id)));
  revalidatePath('/account');
}
