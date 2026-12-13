'use server';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';

import { accessRole, createSignInCode, validServerId, validState } from '@/lib/access';
import { db } from '@/lib/db/client';
import { server } from '@/lib/db/schema';
import { requireUser } from '@/lib/session';

import { authorizePath } from './path';

/** Continue on the confirm page: checks again, then sends the browser back to the app with a one-time code. */
export async function continueToServer(serverId: string, state: string) {
  if (!validServerId(serverId) || !validState(state)) redirect('/authorize');
  const user = await requireUser(authorizePath(serverId, state));
  const linked = await db.query.server.findFirst({ where: eq(server.id, serverId) });
  // Anything changed since the page loaded: show it again, with the reason
  if (!linked?.appUrl || !(await accessRole(db, serverId, user.id))) redirect(authorizePath(serverId, state));

  const back = new URL(linked.appUrl);
  back.searchParams.set('varro_code', await createSignInCode(db, serverId, user.id));
  back.searchParams.set('varro_state', state);
  redirect(back.toString());
}
