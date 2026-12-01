'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Writes each scene's progress (--p, 0..1) as you scroll, toggles a few classes, and runs the one-shot reveals.
 * one scroll listener and requestAnimationFrame, no animation library. CSS does the moving.
 */
export default function Motion() {
  const pathname = usePathname(); // rescan the page's scenes and reveals on every route
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('motion')) return; // reduced motion: static page

    const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
    const hero = document.querySelector<HTMLElement>('[data-hero]');
    const nav = document.querySelector<HTMLElement>('[data-nav]');
    let lastY = window.scrollY;
    let queued = false;
    let raf = 0;

    const frame = () => {
      queued = false;
      const vh = window.innerHeight;
      // read every rect first, then write, so styles are not flushed between reads
      const boxes = scenes.map((el) => el.getBoundingClientRect());
      scenes.forEach((el, i) => {
        const box = boxes[i];
        if (box.bottom < -vh || box.top > 2 * vh) return;
        const range = box.height - vh;
        const p = Math.min(1, Math.max(0, range > 0 ? -box.top / range : (vh - box.top) / (vh + box.height)));
        el.style.setProperty('--p', p.toFixed(4));
        if (el.dataset.on) el.classList.toggle('on', p >= Number(el.dataset.on));
        if (el === hero) {
          el.classList.toggle('bar-off', p > 0.1);
          el.classList.toggle('copy-on', p > 0.8);
        }
      });
      const y = window.scrollY;
      nav?.classList.toggle('nav-hide', y > lastY && y > 80);
      nav?.classList.toggle('nav-solid', !hero || y > hero.offsetHeight - vh); // no hero: solid on every other page
      lastY = y;
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        raf = requestAnimationFrame(frame);
      }
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    frame();

    // Hidden only once this runs, so a script error never hides content
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    const reveals = document.querySelectorAll('[data-reveal]');
    reveals.forEach((el) => io.observe(el));
    if (reveals.length) root.classList.add('reveal-ready'); // nothing to reveal on other pages

    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      io.disconnect();
      cancelAnimationFrame(raf);
      root.classList.remove('reveal-ready');
      nav?.classList.remove('nav-hide', 'nav-solid');
    };
  }, [pathname]);
  return null;
}
