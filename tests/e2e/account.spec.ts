import { expect, test } from '@playwright/test';

test('sign up, buy Pass, link a server by PIN, cancel', async ({ page, request }) => {
  const email = `e2e-${Date.now()}@example.test`;
  await page.goto('/signup');
  await page.getByLabel('Name').fill('E2E');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('e2e-password-123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText('You are on Varro Free')).toBeVisible();

  await page.goto('/checkout?product=pass&billing=monthly');
  await page.getByRole('button', { name: 'Pay BHD 1.500' }).click();
  await expect(page.getByText('Payment successful')).toBeVisible();

  // The Varro app's side, done with plain API calls
  const serverId = `srv-${Date.now()}`;
  const pin = await (
    await request.post('/api/pins', { data: { serverId, serverName: 'Living room' } })
  ).json();
  await page.goto('/link');
  await page.getByLabel('Code').fill(pin.code);
  await page.getByRole('button', { name: 'Link server' }).click();
  await expect(page.getByText('Living room is now linked')).toBeVisible();
  expect((await (await request.get(`/api/pins/${pin.id}`)).json()).status).toBe('linked');
  expect((await (await request.get(`/api/servers/${serverId}/plan`)).json()).product).toBe('pass');

  await page.goto('/account');
  await expect(page.getByText('Living room')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel subscription' }).click();
  await expect(page.getByText('You are on Varro Free')).toBeVisible();
  expect((await (await request.get(`/api/servers/${serverId}/plan`)).json()).product).toBeNull();
});

test('checkout and link ask you to sign in first', async ({ page }) => {
  await page.goto('/checkout?product=pass&billing=yearly');
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.goto('/link');
  await expect(page).toHaveURL(/\/login\?next=%2Flink/);
});
