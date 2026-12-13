import { json, preflight } from '@/lib/cors';
import { db } from '@/lib/db/client';
import { pinClaim, pinStatus } from '@/lib/pins';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const status = await pinStatus(db, id);
    if (!status) return json({ error: 'No such PIN' }, 404);
    // Linked: also who claimed it, for the server's Varro plugin (the PIN Id is known only to that server)
    return json(status === 'linked' ? { status, ...(await pinClaim(db, id)) } : { status });
  } catch {
    return json({ error: 'Server error' }, 500);
  }
}

export const OPTIONS = preflight;
