import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';

import Loader from '@/components/home/Loader';
import Motion from '@/components/home/Motion';
import Footer from '@/components/ui/Footer';
import Nav from '@/components/ui/Nav';
import SmoothScroll from '@/components/ui/SmoothScroll';

import 'lenis/dist/lenis.css';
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

const TITLE = { default: 'Varro: your media server, everywhere', template: '%s · Varro' };
const DESCRIPTION =
  'Varro is a personal media server. Free at home. Varro Remote and Varro Pass add remote streaming, offline downloads, parental controls and backup.';

// Link previews: the image is app/opengraph-image.jpg, made absolute against metadataBase
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://varro.hasanali117.org'),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: 'Varro',
  openGraph: { type: 'website', siteName: 'Varro', locale: 'en_GB', title: TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};
export const viewport: Viewport = { themeColor: '#0c0d1b' };

// Enable scroll animations unless reduced motion is preferred. With them, on the homepage but not on a section link,
// put up the loading screen (.loading): <Loader /> starts the opening (.intro) once the page is ready, and if
// something never arrives, this does after 8 seconds.
// A home section link jumps to its section once the page has loaded and its sections have their final heights.
// Only on a fresh visit (on a reload or going back, the browser puts the reader back where they were), and not if
// the reader has started moving the page themselves. Smooth scrolling is only switched on at load (.ready):
// earlier, the browser would start sliding towards the section while the page is still loading, past the hero,
// and the jump could not tell that slide from the reader scrolling.
const MOTION = `(function(){var d=document.documentElement,moved=false;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion');if(!location.hash&&location.pathname==='/'){d.classList.add('loading');setTimeout(function(){d.classList.replace('loading','intro')},8000)}}
['wheel','touchstart','keydown','pointerdown'].forEach(function(e){addEventListener(e,function(){moved=true},{once:true,passive:true,capture:true})});
addEventListener('load',function(){d.classList.add('ready');try{var n=performance.getEntriesByType('navigation')[0],t=location.pathname==='/'&&!moved&&(!n||n.type==='navigate')&&location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView({behavior:'instant'})}catch(e){}},{once:true})})();`;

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
        <Loader />
        <Nav />
        {children}
        <Motion />
        <SmoothScroll />
        <Footer />
      </body>
    </html>
  );
}
