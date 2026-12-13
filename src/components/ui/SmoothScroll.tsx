'use client';
import Lenis from 'lenis';
import { useEffect } from 'react';

/**
 * Smooth wheel scrolling (Lenis) on every page, with section links eased too. Touch keeps the browser's own
 * scrolling, and with reduced motion (no .motion class) nothing changes.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return;
    // anchors: section links ease too, stopping at html's scroll-padding-top (clears the fixed header)
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
