import { type Browser, expect, type Page, test } from '@playwright/test';

// Sign in with Varro, website side. The Varro app and its plugin are stood in for by the URL checks and
// plain API calls; the real app is tested end to end separately.
// A home server's Varro app; the browser never reaches it, a stand-in page answers instead
const APP = 'http://varro-home.test:8096/web/';

let people = 0;

/**
 * A new account in its own browser. Each gets its own client address, because Better Auth allows only a
 * few sign-ups per address every 10 seconds.
 */
async function signUp(browser: Browser, baseURL: string | undefined, name: string) {
  const ip = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${++people}`;
  const page = await (
    await browser.newContext({ baseURL, extraHTTPHeaders: { 'x-forwarded-for': ip } })
  ).newPage();
  const email = `${name}-${Date.now()}@example.test`;
  await page.goto('/signup');
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('e2e-password-123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/account$/);
  return { page, email };
}

/** Opens /authorize as the app would and presses Continue; returns the code the app gets back. */
async function authorize(page: Page, serverId: string, state: string) {
  await page.route(`${APP}**`, (route) => route.fulfill({ body: 'Varro app stand-in' }));
  await page.goto(`/authorize?server=${serverId}&state=${state}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL((url) => url.href.startsWith(APP), { waitUntil: 'commit' });
  const back = new URL(page.url());
  expect(back.searchParams.get('varro_state')).toBe(state);
  return back.searchParams.get('varro_code')!;
}

test('owner and invitee sign in with Varro; a stranger and a removed invitee are refused', async ({
  browser,
  request,
  baseURL,
}) => {
  const { page: guestPage, email: guestEmail } = await signUp(browser, baseURL, 'guest');
  const { page: strangerPage } = await signUp(browser, baseURL, 'stranger');
  const { page } = await signUp(browser, baseURL, 'owner');

  // The app asks for a PIN, saying where it lives; the owner enters it
  const serverId = `srv-${Date.now()}`;
  const pin = await (
    await request.post('/api/pins', { data: { serverId, serverName: 'Living room', appUrl: APP } })
  ).json();
  await page.goto('/link');
  await page.getByLabel('Code').fill(pin.code);
  await page.getByRole('button', { name: 'Link server' }).click();
  await expect(page.getByText('Living room is now linked')).toBeVisible();

  await page.goto('/account');
  await page.getByPlaceholder('Their Varro account email').fill('nobody@example.test');
  await page.getByRole('button', { name: 'Invite' }).click();
  await expect(page.getByText('No Varro account uses that email')).toBeVisible();
  await page.getByPlaceholder('Their Varro account email').fill(guestEmail);
  await page.getByRole('button', { name: 'Invite' }).click();
  await expect(page.getByText(`Invited ${guestEmail}`)).toBeVisible();
  // The innermost list item: the server's own item contains the email too
  const guestRow = page.getByRole('listitem').filter({ hasText: guestEmail }).last();
  await expect(guestRow).toBeVisible();

  const redeem = (code: string) => request.post(`/api/servers/${serverId}/sign-in`, { data: { code } });

  // Owner: shown as the owner, redeemed once as 'owner'
  await page.goto(`/authorize?server=${serverId}&state=owner-state`);
  await expect(page.getByRole('heading', { name: 'Sign in to Living room' })).toBeVisible();
  await expect(page.getByText('the owner of this server')).toBeVisible();
  await expect(page.getByText('at varro-home.test:8096')).toBeVisible();
  const ownerCode = await authorize(page, serverId, 'owner-state');
  const owner = await redeem(ownerCode);
  expect(owner.status()).toBe(200);
  expect((await owner.json()).role).toBe('owner');
  expect((await redeem(ownerCode)).status()).toBe(400);

  // Invitee
  const guest = await redeem(await authorize(guestPage, serverId, 'guest-state'));
  expect(await guest.json()).toMatchObject({ email: guestEmail, role: 'member' });

  // Stranger
  await strangerPage.goto(`/authorize?server=${serverId}&state=s`);
  await expect(strangerPage.getByRole('heading', { name: 'No access to this server' })).toBeVisible();
  await expect(strangerPage.getByText('Ask the owner to invite you')).toBeVisible();

  // Owner removes the invitee: their next sign-in is refused
  await page.goto('/account');
  await guestRow.getByRole('button', { name: 'Remove' }).click();
  await expect(guestRow).toBeHidden();
  await guestPage.goto(`/authorize?server=${serverId}&state=g2`);
  await expect(guestPage.getByRole('heading', { name: 'No access to this server' })).toBeVisible();
});

test('authorize asks you to sign in first and refuses broken links and unlinked servers', async ({
  page: anonymous,
  browser,
  baseURL,
}) => {
  await anonymous.goto('/authorize?server=srv-x&state=abc');
  await expect(anonymous).toHaveURL(/\/login\?next=%2Fauthorize%3Fserver%3Dsrv-x%26state%3Dabc/);

  const { page } = await signUp(browser, baseURL, 'lonely');
  await page.goto('/authorize?server=srv-never-linked&state=abc');
  await expect(page.getByRole('heading', { name: 'This server is not linked' })).toBeVisible();
  await page.goto('/authorize?server=srv-x&state=<script>');
  await expect(page.getByRole('heading', { name: 'This sign-in link is broken' })).toBeVisible();
});
