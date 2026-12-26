import { expect, type Page, test } from '@playwright/test';

/** The loading screen has let go of the page: the opening plays and the page can be scrolled */
const opened = (page: Page) => expect(page.locator('html')).not.toHaveClass(/loading/, { timeout: 10_000 });

/** Is anything in the hero moving? */
const moving = (page: Page) =>
  page.evaluate(() =>
    document
      .querySelector('[data-hero]')!
      .getAnimations({ subtree: true })
      .some((a) => a.playState === 'running'),
  );

/** A browser that has never drawn this page: everything waits while it draws the first screen, the first time */
const firstVisit = (page: Page) =>
  page.addInitScript(() => {
    if (sessionStorage.visited) return;
    sessionStorage.visited = true;
    new MutationObserver((_, watch) => {
      if (!document.documentElement.classList.contains('intro')) return;
      watch.disconnect();
      const until = performance.now() + 400;
      while (performance.now() < until);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });

/** A browser that has drawn it before: the first screen is there at once */
const laterVisit = (page: Page) =>
  page.addInitScript(() => {
    window.requestAnimationFrame = (step) => window.setTimeout(() => step(performance.now()), 5);
  });

for (const [width, height] of [
  [375, 812],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
]) {
  test(`no sideways scrolling at ${width}x${height}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await opened(page);
    await page.mouse.wheel(0, 20000);
    await page.waitForFunction(() => scrollY > 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('reduced motion gives a static page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/motion|loading/);
  await expect(page.locator('[data-loader]')).toBeHidden();
  await expect(page.getByRole('heading', { name: /Your movies/i })).toBeVisible();
});

test('a link to #plans lands on the plans, past the intro', async ({ page }) => {
  await page.goto('/#plans');
  await page.waitForLoadState('load');
  await expect(page.locator('html')).not.toHaveClass(/intro|loading/);
  await expect(page.locator('[data-loader]')).toBeHidden();
  const top = await page.evaluate(() => document.querySelector('#plans')!.getBoundingClientRect().top);
  expect(Math.abs(top - 80)).toBeLessThan(30);
});

test('the loading screen holds the page still until every photo is in', async ({ page }) => {
  await laterVisit(page); // on a first one the page goes by behind the screen
  let arrive = () => {};
  const photo = new Promise<void>((resolve) => (arrive = resolve));
  // the last photo on the page
  await page.route(/media%2Fcity/, async (route) => {
    await photo;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-hero].live', { state: 'attached' }); // awake: only the photo is missing
  await page.waitForFunction(() => performance.now() > 2500); // and the light has crossed
  await expect(page.locator('html')).toHaveClass(/loading/);
  await expect(page.locator('[data-loader]')).toBeVisible();
  expect(await moving(page)).toBe(false);
  await page.mouse.wheel(0, 2000);
  await page.keyboard.press('End');
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => scrollY)).toBe(0);

  arrive();
  await opened(page);
  expect(await moving(page)).toBe(true);
  await expect(page.locator('[data-loader]')).toBeHidden();
  await page.mouse.wheel(0, 2000);
  await page.waitForFunction(() => scrollY > 0);
});

test('the page opens anyway when a photo never arrives', async ({ page }) => {
  await page.clock.install();
  await page.route(/hero-back/, () => {}); // never answered
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveClass(/loading/);
  await page.clock.fastForward(10_000);
  await opened(page);
  expect(await moving(page)).toBe(true);
});

test('the page opens even if its scripts never arrive', async ({ page }) => {
  await page.clock.install();
  await page.route(/_next\/static\/.*\.js/, (route) => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveClass(/loading/);
  // the loading screen is up first, on its own: the scene behind it takes the browser far longer to draw
  await expect(page.locator('[data-loader]')).toBeVisible();
  await expect(page.locator('[data-hero]')).toBeHidden();
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.clock.fastForward(10_000);
  await opened(page);
  await expect(page.locator('[data-hero]')).toBeVisible();
  await page.mouse.wheel(0, 2000);
  await page.waitForFunction(() => scrollY > 0);
});

test('the page opens in good time in a browser that hands out frames sparingly', async ({ page }) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = (step) => window.setTimeout(() => step(performance.now()), 1000);
  });
  await page.goto('/');
  // well before the head script would give up, at 8 seconds
  await expect(page.locator('html')).not.toHaveClass(/loading/, { timeout: 6500 });
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the loading screen stays for a second or more, however fast the page loads', async ({ page }) => {
  await page.addInitScript(() => {
    const times: Record<string, number> = {};
    Object.assign(window, { times });
    new MutationObserver(() => {
      const { classList } = document.documentElement;
      if (classList.contains('loading')) times.shown ??= performance.now();
      else if (times.shown) times.gone ??= performance.now();
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  await page.goto('/');
  await opened(page);
  const { shown, gone } = await page.evaluate(
    () => (window as unknown as { times: Record<string, number> }).times,
  );
  expect(gone - shown).toBeGreaterThan(1000);
});

test('every photo is there by the time the page opens', async ({ page }) => {
  // those of the first screen at once, the others take their time
  await page.route(/_next\/image(?!.*hero)/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto('/');
  await opened(page);
  const late = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll<HTMLImageElement>('main img')).filter(
        (img) => !img.complete || !img.naturalWidth,
      ).length,
  );
  expect(late).toBe(0);
});

test('on a first visit the whole page has been drawn by the time it opens', async ({ page }) => {
  await firstVisit(page);
  await page.addInitScript(() => {
    const stops: number[] = [];
    Object.assign(window, { stops });
    const look = () => {
      if (document.documentElement.classList.contains('loading')) stops.push(scrollY);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.goto('/');
  await opened(page);

  const { stops, screen, end, devices } = await page.evaluate(() => {
    const box = document.querySelector('[aria-labelledby="screensTitle"]')!.getBoundingClientRect();
    return {
      stops: [...(window as unknown as { stops: number[] }).stops, 0].sort((a, b) => a - b),
      screen: innerHeight,
      end: document.documentElement.scrollHeight - innerHeight,
      devices: [box.top, box.bottom - innerHeight],
    };
  });
  const steps = stops.slice(1).map((stop, i) => ({ stop, step: stop - stops[i] }));
  expect(Math.max(...stops)).toBe(end);
  expect(Math.max(...steps.map(({ step }) => step))).toBeLessThanOrEqual(screen / 2 + 1);
  // the devices are drawn anew at every size they shrink through, so they go by in small steps
  const shrinking = steps.filter(({ stop }) => stop > devices[0] + 1 && stop < devices[1]);
  expect(Math.max(...shrinking.map(({ step }) => step))).toBeLessThanOrEqual(screen / 16 + 1);

  // The reader starts at the top, and what comes into view on the way down is still to do so
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('[data-nav]')).not.toHaveClass(/nav-hide|nav-solid/);
  const heading = page.getByRole('heading', { name: 'FAQ' });
  await expect(heading).not.toHaveClass(/in/);
  await expect(heading).toHaveCSS('opacity', '0');
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveCSS('opacity', '1');
});

test('on a first visit the page goes by as its photos come in, not after the last one', async ({ page }) => {
  await firstVisit(page);
  let arrive = () => {};
  const photo = new Promise<void>((resolve) => (arrive = resolve));
  await page.route(/media%2Fcity/, async (route) => {
    await photo;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  // how far down the screen the section with that photo starts
  const city = () =>
    page.evaluate(() => {
      const section = document.querySelector('[aria-labelledby="cityTitle"]');
      return section ? section.getBoundingClientRect().top / innerHeight : Infinity;
    });
  await expect.poll(city, { timeout: 7000 }).toBeLessThan(1);
  await page.waitForTimeout(300);
  expect(await city()).toBeGreaterThan(0); // it waits there
  await expect(page.locator('html')).toHaveClass(/loading/);

  arrive();
  await opened(page);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the page opens at the top when a photo further down never arrives', async ({ page }) => {
  await firstVisit(page);
  await page.route(/media%2Fcity/, () => {}); // never answered
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveClass(/loading/);
  await opened(page);
  expect(await page.evaluate(() => [scrollY, history.scrollRestoration])).toEqual([0, 'auto']);
});

test('a browser that has drawn the page before is not kept waiting for that', async ({ page }) => {
  await laterVisit(page);
  await page.addInitScript(() => addEventListener('scroll', () => Object.assign(window, { moved: true })));
  await page.goto('/');
  await opened(page);
  expect(await page.evaluate(() => 'moved' in window)).toBe(false);
});

test('a computer that is always slow to draw the first screen has the page go by once per browser version', async ({
  page,
}) => {
  await firstVisit(page);
  await page.addInitScript(() => addEventListener('scroll', () => Object.assign(window, { moved: true })));
  const wentBy = () => page.evaluate(() => 'moved' in window);
  await page.goto('/');
  await opened(page);
  expect(await wentBy()).toBe(true);

  await page.evaluate(() => sessionStorage.clear()); // the first screen will take as long again
  await page.reload();
  await opened(page);
  expect(await wentBy()).toBe(false);

  // An update has the browser start over. A small one only shows in its full version, not in navigator.userAgent.
  await page.addInitScript(() => {
    const getHighEntropyValues = async () => ({
      fullVersionList: [{ brand: 'Chromium', version: '999.0.0.1' }],
    });
    Object.defineProperty(navigator, 'userAgentData', { value: { getHighEntropyValues } });
  });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await opened(page);
  expect(await wentBy()).toBe(true);
});

test('a browser that refuses to store anything opens the page in good time', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await firstVisit(page);
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Access is denied for this document.', 'SecurityError');
      },
    }),
  );
  await page.goto('/');
  await opened(page);
  expect(errors).toEqual([]);
});

test('a refresh behind the loading screen opens at the top, one further down stays there', async ({
  page,
}) => {
  await firstVisit(page);
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForFunction(() => scrollY > 2000); // the page is going by, being drawn
  await page.reload({ waitUntil: 'commit' });
  await opened(page);
  expect(await page.evaluate(() => scrollY)).toBe(0);

  await page.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' }));
  await page.reload();
  await opened(page);
  expect(await page.evaluate(() => scrollY)).toBe(3000);
});

test('coming back to the homepage from another page does not show the loading screen again', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('[data-loader]')).toBeVisible();
  await opened(page);
  await expect(page.locator('[data-loader]')).toBeHidden();
  await page.getByRole('link', { name: 'Download', exact: true }).first().click();
  await page.waitForURL('/download');
  await page.getByRole('link', { name: 'Varro home' }).click();
  await page.waitForURL('/');
  await expect(page.getByRole('heading', { name: /Your movies/i })).toBeAttached();
  await expect(page.locator('[data-loader]')).toBeHidden({ timeout: 1 });
  // and the opening (the steps that hold their first frame until they start) has nothing to wait for
  const waits = await page.evaluate(() =>
    document
      .querySelector('[data-hero]')!
      .getAnimations({ subtree: true })
      .map((a) => a.effect!.getComputedTiming())
      .filter((t) => t.fill === 'backwards')
      .map((t) => t.delay!),
  );
  expect(Math.min(...waits)).toBe(0);
});
