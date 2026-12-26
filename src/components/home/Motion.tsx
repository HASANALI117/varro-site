'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * How long, in seconds, the mouse tilt takes to close most of the gap to the pointer. 0 locks it to the pointer.
 * Scroll-driven values (--p, --q) follow the scroll directly: SmoothScroll (Lenis) already eases it.
 */
const GLIDE = 0.14;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Gives each scene its scroll progress, toggles a few classes, and runs the one-shot reveals.
 * A scene asks for what it needs in the markup:
 *
 *   data-scene          --p, 0..1. A scene taller than the screen is taken to be pinned (a sticky stage inside):
 *                       from its top reaching the top of the screen to its bottom reaching the bottom.
 *                       A shorter one gets its whole pass instead.
 *   data-scene="pass"   --p over its whole pass, whatever its height: from entering at the bottom of the screen
 *                       to leaving at the top
 *   data-stack          --q, 0..1: how much of it the next scene (its next sibling) has slid over
 *   data-tilt           --tx and --ty, -1..1: where the mouse is on the screen, while the scene is on it
 *   data-on="0.55"      the class .on from that progress onwards
 *
 * --tx and --ty glide (see GLIDE), and a scene has the class .live while it is on screen.
 * Scroll, resize and mouse listeners feed one requestAnimationFrame loop that
 * runs only while something is still gliding; CSS does the moving.
 */
export default function Motion() {
  const pathname = usePathname(); // rescan the page's scenes and reveals on every route
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('motion')) return; // reduced motion: static page

    const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'), (el) => ({
      el,
      p: -1, // not placed yet: the first frame jumps straight to its value
      q: 0,
      tx: 0,
      ty: 0,
      live: false,
    }));
    const tilted = scenes.filter((s) => s.el.dataset.tilt !== undefined);
    const hero = document.querySelector<HTMLElement>('[data-hero]');
    const heroAt = scenes.findIndex((s) => s.el === hero);
    const nav = document.querySelector<HTMLElement>('[data-nav]');
    const mouse = { x: 0, y: 0 };
    let lastY = window.scrollY;
    let raf = 0;
    let then = 0; // time of the previous frame while gliding, 0 when idle

    const frame = (now: number) => {
      raf = 0;
      // share of the gap closed this frame; the same glide at any frame rate
      const dt = then ? Math.min(0.05, (now - then) / 1000) : 1 / 60;
      const step = GLIDE > 0 ? 1 - Math.exp(-dt / GLIDE) : 1;
      let gliding = false;
      const approach = (from: number, to: number, jump: boolean) => {
        const gap = to - from;
        // also when the target is not a number (a screen of no height): stay put instead of gliding for ever
        if (jump || !(Math.abs(gap) >= 0.0005)) return Number.isFinite(to) ? to : from;
        gliding = true;
        return from + gap * step;
      };

      // read everything first, then write, so styles are not flushed between reads
      const vh = window.innerHeight;
      const y = window.scrollY;
      const boxes = scenes.map((s) => s.el.getBoundingClientRect());
      scenes.forEach((s, i) => {
        const { el } = s;
        const box = boxes[i];
        // lets a scene run its idle loops (sway, shimmer) only while it is on screen
        const live = box.bottom > 0 && box.top < vh;
        if (live !== s.live) el.classList.toggle('live', (s.live = live));

        const pinned = box.height - vh;
        const pass = (vh - box.top) / (vh + box.height);
        const p = approach(
          s.p,
          clamp(pinned > 0 && el.dataset.scene !== 'pass' ? -box.top / pinned : pass),
          true,
        );
        if (p !== s.p) {
          s.p = p;
          el.style.setProperty('--p', p.toFixed(4));
          if (el.dataset.on) el.classList.toggle('on', p >= Number(el.dataset.on));
          if (el === hero) {
            el.classList.toggle('bar-off', p > 0.1);
            el.classList.toggle('copy-on', p > 0.8);
          }
        }

        if (el.dataset.stack !== undefined) {
          const over = scenes[i + 1]?.el === el.nextElementSibling ? boxes[i + 1] : undefined;
          const q = approach(s.q, over ? clamp((box.bottom - over.top) / box.height) : 0, true);
          if (q !== s.q) el.style.setProperty('--q', (s.q = q).toFixed(4));
        }

        if (live && el.dataset.tilt !== undefined) {
          const tx = approach(s.tx, mouse.x, false);
          const ty = approach(s.ty, mouse.y, false);
          if (tx !== s.tx) el.style.setProperty('--tx', (s.tx = tx).toFixed(3));
          if (ty !== s.ty) el.style.setProperty('--ty', (s.ty = ty).toFixed(3));
        }
      });
      // only when the page has moved: glide frames run without scrolling and must not bring the header back
      if (y !== lastY) nav?.classList.toggle('nav-hide', y > lastY && y > 80);
      // solid once the hero has gone by; no hero: solid on every other page
      nav?.classList.toggle('nav-solid', heroAt < 0 || y > boxes[heroAt].height - vh);
      lastY = y;

      then = gliding ? now : 0;
      if (gliding) raf = requestAnimationFrame(frame);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const point = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (tilted.some((s) => s.live)) queue();
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (tilted.length) window.addEventListener('pointermove', point, { passive: true });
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
    const hide = () => {
      const reveals = Array.from(document.querySelectorAll('[data-reveal]'));
      const screen = window.innerHeight;
      reveals.forEach((el) => {
        const box = el.getBoundingClientRect();
        // Already on screen (a section link, a reload): the reader is looking at it as the server painted it.
        // Hiding it now only to fade it back in would be a flash, so it is no longer a reveal.
        if (box.bottom > 0 && box.top < screen) el.removeAttribute('data-reveal');
        else io.observe(el);
      });
      if (reveals.length) root.classList.add('reveal-ready'); // nothing to reveal on other pages
    };
    // Not behind the loading screen: there the whole page goes by to be drawn (Loader.tsx), unseen by the reader
    const opened = new MutationObserver(() => {
      if (root.classList.contains('loading')) return;
      opened.disconnect();
      hide();
    });
    if (root.classList.contains('loading')) opened.observe(root, { attributeFilter: ['class'] });
    else hide();

    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      window.removeEventListener('pointermove', point);
      io.disconnect();
      opened.disconnect();
      cancelAnimationFrame(raf);
      root.classList.remove('reveal-ready');
      nav?.classList.remove('nav-hide', 'nav-solid');
    };
  }, [pathname]);
  return null;
}
