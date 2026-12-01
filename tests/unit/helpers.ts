import { db } from '@/lib/db/client';
import { user } from '@/lib/db/schema';

export async function addUser(id = crypto.randomUUID()) {
  const now = new Date();
  await db
    .insert(user)
    .values({
      id,
      name: id,
      email: `${id}@example.test`,
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
    });
  return id;
}
