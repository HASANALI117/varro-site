/**
 * Where to go after signing in. Only paths on this site, so ?next= can't send people elsewhere:
 * resolved the way the browser will resolve it (tabs and newlines dropped, backslashes as slashes),
 * and refused if that lands on another origin.
 */
export function safeNext(next: string | null, fallback = '/account') {
  if (!next?.startsWith('/')) return fallback;
  try {
    const url = new URL(next, 'http://site.invalid');
    return url.origin === 'http://site.invalid' ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
