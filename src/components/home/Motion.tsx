'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * How long, in seconds, a scene takes to close most of the gap to the scroll position.
 * A mouse wheel moves the page in steps; with this the scenes keep gliding between steps and settle softly.
 * 0 locks every scene to the scroll position again.
 */
const GLIDE = 0.14;

/**
 * Gives each scene its scroll progress (--p, 0..1), toggles a few classes, and runs the one-shot reveals.
 * one scroll listener and requestAnimationFrame, no animation library. CSS does the moving.
 */
export default function Motion() {
  const pathname = usePathname(); // rescan the page's scenes and reveals on every route
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('motion')) return; // reduced motion: static page

    const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'), (el) => ({
      el,
      p: -1, // not placed yet: the first frame jumps straight to its value
      live: false,
    }));
    const hero = document.querySelector<HTMLElement>('[data-hero]');
    const nav = document.querySelector<HTMLElement>('[data-nav]');
    let lastY = window.scrollY;
    let raf = 0;
    let then = 0; // time of the previous frame while gliding, 0 when idle

    const frame = (now: number) => {
      raf = 0;
      const vh = window.innerHeight;
      // share of the gap closed this frame; the same glide at any frame rate
      const dt = then ? Math.min(0.05, (now - then) / 1000) : 1 / 60;
      const step = GLIDE > 0 ? 1 - Math.exp(-dt / GLIDE) : 1;
      // read every rect first, then write, so styles are not flushed between reads
      const boxes = scenes.map((s) => s.el.getBoundingClientRect());
      let gliding = false;
      scenes.forEach((s, i) => {
        const { el } = s;
        const box = boxes[i];
        // lets a scene run its idle loops (sway, shimmer) only while it is on screen
        const live = box.bottom > 0 && box.top < vh;
        if (live !== s.live) el.classList.toggle('live', (s.live = live));

        const range = box.height - vh;
        const target = Math.min(
          1,
          Math.max(0, range > 0 ? -box.top / range : (vh - box.top) / (vh + box.height)),
        );
        const gap = target - s.p;
        // far-away scenes jump: there is nothing to glide through off screen
        const far = box.bottom < -vh || box.top > 2 * vh;
        const p = far || s.p < 0 || Math.abs(gap) < 0.0005 ? target : s.p + gap * step;
        if (p === s.p) return;
        if (p !== target) gliding = true;
        s.p = p;
        el.style.setProperty('--p', p.toFixed(4));
        if (el.dataset.on) el.classList.toggle('on', p >= Number(el.dataset.on));
        if (el === hero) {
          el.classList.toggle('bar-off', p > 0.1);
          el.classList.toggle('copy-on', p > 0.8);
        }
      });
      const y = window.scrollY;
      // only when the page has moved: glide frames run without scrolling and must not bring the header back
      if (y !== lastY) nav?.classList.toggle('nav-hide', y > lastY && y > 80);
      nav?.classList.toggle('nav-solid', !hero || y > hero.offsetHeight - vh); // no hero: solid on every other page
      lastY = y;

      then = gliding ? now : 0;
      if (gliding) raf = requestAnimationFrame(frame);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    frame(performance.now());

    // Hidden only once this runs, so a script error never hides content
    const io = new IntersectionObserver(
      (entries) => {
        let wait = 0; // what comes into view together reveals one after another
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target as HTMLElement).style.setProperty('--wait', String(wait++));
          e.target.classList.add('in');
          io.unobserve(e.target);
        });
      },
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
