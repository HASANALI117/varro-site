'use client';
import { useEffect } from 'react';

/**
 * Writes each scene's progress (--p, 0..1) as you scroll, toggles a few classes, and runs the one-shot reveals.
 * one scroll listener and requestAnimationFrame, no animation library. CSS does the moving.
 */
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('motion')) return; // reduced motion: static page

    const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
    const hero = document.querySelector<HTMLElement>('[data-hero]');
    const nav = document.querySelector<HTMLElement>('[data-nav]');
    let lastY = window.scrollY;
    let queued = false;

    const frame = () => {
      queued = false;
      const vh = window.innerHeight;
      for (const el of scenes) {
        const box = el.getBoundingClientRect();
        if (box.bottom < -vh || box.top > 2 * vh) continue;
        const range = box.height - vh;
        const p = Math.min(1, Math.max(0, range > 0 ? -box.top / range : (vh - box.top) / (vh + box.height)));
        el.style.setProperty('--p', p.toFixed(4));
        if (el.dataset.on) el.classList.toggle('on', p >= Number(el.dataset.on));
        if (el === hero) {
          el.classList.toggle('bar-off', p > 0.1);
          el.classList.toggle('copy-on', p > 0.8);
        }
      }
      const y = window.scrollY;
      nav?.classList.toggle('nav-hide', y > lastY && y > 80);
      nav?.classList.toggle('nav-solid', y > (hero ? hero.offsetHeight - vh : vh));
      lastY = y;
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(frame);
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
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    root.classList.add('reveal-ready');

    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      io.disconnect();
    };
  }, []);
  return null;
}
