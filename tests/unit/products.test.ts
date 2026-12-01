import { expect, test } from 'vitest';

import { PRODUCTS, bhd, priceOf } from '@/data/products';

test('formats Bahraini dinars with three decimals', () => {
  expect(bhd(1.5)).toBe('BHD 1.500');
  expect(bhd(0)).toBe('BHD 0.000');
});

test('looks up prices, with no lifetime Varro Remote', () => {
  expect(priceOf('pass', 'yearly')).toBe(15);
  expect(priceOf('remote', 'monthly')).toBe(0.5);
  expect(priceOf('remote', 'lifetime')).toBeUndefined();
});

test('lists Free, Remote and Pass in that order', () => {
  expect(PRODUCTS.map((p) => p.id)).toEqual(['free', 'remote', 'pass']);
});
