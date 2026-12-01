'use server';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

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
