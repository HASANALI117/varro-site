const BASE = 'http://site.invalid';

/**
 * Where to go after signing in. Only paths on this site, so ?next= can't send people elsewhere:
 * resolved the way the browser will resolve it (tabs and newlines dropped, backslashes as slashes, dot
 * segments removed), and refused if that lands on another origin or leaves a path the browser would
 * read as another host (//evil.com).
 */
export function safeNext(next: string | null, fallback = '/account') {
  if (!next?.startsWith('/')) return fallback;
  try {
    const url = new URL(next, BASE);
    const out = url.pathname + url.search + url.hash;
    return url.origin === BASE && !out.startsWith('//') && !out.startsWith('/\\') ? out : fallback;
  } catch {
    return fallback;
  }
}
