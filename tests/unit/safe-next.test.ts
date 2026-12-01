import { expect, test } from 'vitest';

import { safeNext } from '@/lib/safe-next';

test('keeps paths on this site', () => {
  expect(safeNext('/checkout?product=pass&billing=yearly')).toBe('/checkout?product=pass&billing=yearly');
  expect(safeNext('/link')).toBe('/link');
  expect(safeNext(null)).toBe('/account');
  // Still encoded, so the browser reads it as a path segment on this site
  expect(safeNext('/%09/evil')).toBe('/%09/evil');
});

test('refuses anything that leaves the site', () => {
  for (const next of [
    'https://example.com',
    'javascript:alert(1)',
    '//example.com',
    '/\\example.com',
    '/\t/example.com',
    '/\n/example.com',
    '/.//evil.com',
    '/..//evil.com',
    '/a/..//evil.com',
    '/%2e//evil.com',
  ])
    expect(safeNext(next)).toBe('/account');
});
