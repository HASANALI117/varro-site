import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';

import Motion from '@/components/home/Motion';
import Footer from '@/components/ui/Footer';
import Nav from '@/components/ui/Nav';

import './globals.css';

const display = localFont({
  src: '../assets/fonts/big-shoulders-display-latin-800-normal.woff2',
  weight: '800',
  variable: '--font-display',
});
const sans = localFont({
  src: [
    { path: '../assets/fonts/noto-sans-latin-400-normal.woff2', weight: '400' },
    { path: '../assets/fonts/noto-sans-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: { default: 'Varro: your media server, everywhere', template: '%s · Varro' },
  description:
    'Varro is a personal media server. Free at home. Varro Remote and Varro Pass add remote streaming, offline downloads, parental controls and backup.',
};
export const viewport: Viewport = { themeColor: '#0c0d1b' };

// Same switch as the old head script: animation unless reduced motion; the load intro only on the home page,
// not on a section link. A home section link jumps to its section on load, instantly, instead of scrolling past
// the hero; not if the reader has already scrolled.
const MOTION = `if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion');if(!location.hash&&location.pathname==='/')document.documentElement.classList.add('intro')}
addEventListener('load',function(){var t=location.pathname==='/'&&scrollY===0&&location.hash&&document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView({behavior:'instant'})},{once:true});`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION }} />
      </head>
      <body>
        <Nav />
        {children}
        <Motion />
        <Footer />
      </body>
    </html>
  );
}
