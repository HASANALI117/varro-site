import { json, preflight } from '@/lib/cors';
import { db } from '@/lib/db/client';
import { serverPlan } from '@/lib/subscriptions';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    return json(await serverPlan(db, (await params).id));
  } catch {
    return json({ error: 'Server error' }, 500);
  }
}

export const OPTIONS = preflight;
