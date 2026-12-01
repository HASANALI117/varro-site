import { json, preflight } from '@/lib/cors';
import { db } from '@/lib/db/client';
import { serverPlan } from '@/lib/subscriptions';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return json(await serverPlan(db, (await params).id));
}

export const OPTIONS = preflight;
