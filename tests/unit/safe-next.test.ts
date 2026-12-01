import { expect, test } from 'vitest';

import { safeNext } from '@/lib/safe-next';

test('keeps paths on this site', () => {
  expect(safeNext('/checkout?product=pass&billing=yearly')).toBe('/checkout?product=pass&billing=yearly');
  expect(safeNext('/link')).toBe('/link');
  expect(safeNext(null)).toBe('/account');
});

test('refuses anything that leaves the site', () => {
  for (const next of [
    'https://example.com',
    '//example.com',
    '/\\example.com',
    '/\t/example.com',
    '/\n/example.com',
  ])
    expect(safeNext(next)).toBe('/account');
});
