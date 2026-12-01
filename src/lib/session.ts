import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from './auth';

export async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

/** For pages and actions that need a signed-in user; sends others to sign-in and back. */
export async function requireUser(next: string) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}
