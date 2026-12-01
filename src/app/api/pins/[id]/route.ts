import { json, preflight } from '@/lib/cors';
import { db } from '@/lib/db/client';
import { pinStatus } from '@/lib/pins';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const status = await pinStatus(db, (await params).id);
    return status ? json({ status }) : json({ error: 'No such PIN' }, 404);
  } catch {
    return json({ error: 'Server error' }, 500);
  }
}

export const OPTIONS = preflight;
