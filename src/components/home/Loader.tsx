'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import styles from './Loader.module.css';

const frames = async (count: number) => {
  while (count--) await new Promise(requestAnimationFrame);
};

/**
 * Has the page go by behind the screen, from top to bottom and back to where the reader was. The first time a browser
 * draws an effect it has to build a program for it, and everything on screen waits until it has. Left to the reader's
 * first scroll, that is a stutter in almost every section. It keeps those programs until it is updated, so once is
 * enough. This goes on while the photos come in: `photos` says when those on show are there.
 */
const passBy = async (photos: () => Promise<unknown>) => {
  let store: Record<string, string> = {};
  let browser = navigator.userAgent;
  try {
    store = localStorage;
    // Its version in full, as small updates count too. Not every browser tells, and TypeScript doesn't know of it yet.
    const { userAgentData } = navigator as unknown as {
      userAgentData: { getHighEntropyValues: (names: string[]) => Promise<object> };
    };
    browser = JSON.stringify(await userAgentData.getHighEntropyValues(['fullVersionList']));
  } catch {
    // the browser is set to refuse, or it doesn't tell
  }
  if (store.drawnBy === browser) return;

  const { innerHeight: screen, scrollY: home } = window;
  const end = document.documentElement.scrollHeight - screen;
  const redrawn = document.querySelector('[data-redrawn]')?.getBoundingClientRect();
  if (!redrawn) return; // no longer on the homepage
  const from = redrawn.top + home;
  const to = redrawn.bottom + home - screen;
  // On a slow computer or line, what has been drawn by the 7th second has to do: the head script opens the page at the 8th
  const late = new Promise((resolve) => setTimeout(resolve, 7000 - performance.now()));
  const show = async (top: number, count: number) => {
    scrollTo({ top, behavior: 'instant' });
    await Promise.race([photos(), late]);
    await frames(count);
  };

  history.scrollRestoration = 'manual'; // a refresh meanwhile opens at the top, not wherever the page has got to

  // Half a screen at a time. Scenes only move what has been drawn, except the one marked data-redrawn: it is drawn anew
  // at every step, never quite the same, so it goes by in small ones.
  for (let y = 0; y < end + screen / 2 && performance.now() < 7000;) {
    await show(y, 1);
    y = y < from ? Math.min(y + screen / 2, from) : y + screen / (y < to ? 16 : 2);
  }
  await show(home, 8);
  store.drawnBy = browser;
};

/**
 * The homepage's loading screen: the V as a hairline, with a light crossing it. On <html>, .loading says it is up
 * (the head script in layout.tsx adds it) and .intro that the scene behind it is there, on the opening's first frame.
 * It waits for the fonts, for every photo on the page, and, running in an effect, for the page to be awake: a page
 * that can't scroll yet isn't ready. On a first visit it also has the whole page drawn (passBy).
 */
export default function Loader() {
  const pathname = usePathname();
  const light = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('loading')) return;
    const open = async () => {
      const photos = Array.from(document.querySelectorAll<HTMLImageElement>('main img'));
      photos.forEach((img) => (img.loading = 'eager'));
      // a photo that fails to load must not keep the page shut
      const arrivals = photos.map((img) => img.decode().catch(() => {}));
      const onShow = () =>
        Promise.all(
          arrivals.filter((_, i) => {
            const { top, bottom } = photos[i].closest('main > *')!.getBoundingClientRect(); // its section
            return bottom > 0 && top < innerHeight;
          }),
        );
      await Promise.all([onShow(), document.fonts.ready]);

      // The light finishes the crossing it is on (the first 48% of a round), then stays off. So it crosses at
      // least once, however fast the rest was.
      const [rounds] = light.current!.getAnimations();
      const { currentIteration } = rounds.effect!.getComputedTiming();
      rounds.effect!.updateTiming({ iterations: currentIteration! + 0.48 });
      await rounds.finished;

      // Now that nothing moves, have the scene drawn behind the screen. The first time, a browser can take a second
      // over that, which would show as a stutter in anything moving. It hands out about four frames ahead of its
      // graphics and no more until they are done, so by the eighth the scene is there. Not for ever, though: a page
      // that isn't on show may get a frame a second.
      root.classList.add('intro');
      const start = performance.now();
      await Promise.race([frames(8), new Promise((resolve) => setTimeout(resolve, 3000))]);
      const took = performance.now() - start;
      // Eight frames are over in an eighth of a second. If they took far longer, the scene was new to the browser, and
      // so is the rest of the page. Or the computer is slow. (If they never came, nobody is looking.)
      if (took > 250 && took < 3000) await passBy(onShow);
      history.scrollRestoration = 'auto'; // also after such a refresh, which hands on the setting
      await Promise.all(arrivals);
      root.classList.remove('loading');
    };
    open();
  }, []);

  // Back on the homepage from another page, the opening has no loading screen to wait for
  useEffect(() => {
    if (pathname !== '/') document.documentElement.style.setProperty('--lead', '0s');
  }, [pathname]);

  return (
    <div className={styles.loader} data-loader data-lenis-prevent aria-hidden="true">
      <i className={styles.mark}>
        <b className={styles.light} ref={light} />
      </i>
    </div>
  );
}
