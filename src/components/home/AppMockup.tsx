import Image from 'next/image';

import { FEATURED, pickPosters } from '@/data/films';
import { posters } from '@/data/posters';
import { featuredBackdrop, filmPosters } from '@/lib/films';

import styles from './AppMockup.module.css';
import Poster from './Poster';

type Device = 'tv' | 'laptop' | 'tablet' | 'phone';

// The same seed gives every device the same library
const ROW = posters(5, 8);

// Line icons on a 24-unit grid
const ICONS = {
  cast: 'M2 17a4 4 0 0 1 4 4M2 13a8 8 0 0 1 8 8M2 9a12 12 0 0 1 12 12M2 6V5a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5',
  download: 'M12 3v12m-5-5 5 5 5-5M5 21h14',
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14m9 16-4-4',
  library: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  movie: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4m-4 6h4m8-6h4m-4 6h4',
  show: 'M3 7h18v12H3zm5-4 4 4 4-4',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0m11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  photo: 'M3 5h18v14H3zm0 11 5-5 4 4 3-3 6 6M16 8.5h.01',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zm4 4h4',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1',
  play: 'M7 4.5v15l12-7.5z',
  plus: 'M12 5v14M5 12h14',
};

const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24">
    <path d={ICONS[name]} />
  </svg>
);

/** The Varro app home screen on each device, after the big streaming apps, sized from the screen it sits in. */
export default function AppMockup({ device }: { device: Device }) {
  const real = pickPosters(filmPosters(), ROW.length);
  // Show the featured film backdrop only alongside the real poster set.
  const backdrop = real.length ? featuredBackdrop() : undefined;
  const Layout = { tv: Tv, laptop: Laptop, tablet: Tablet, phone: Phone }[device];
  return (
    <div className={`${styles.ui} ${styles[device]}`}>
      <Layout real={real} backdrop={backdrop} />
    </div>
  );
}

type Props = { real: string[]; backdrop?: string };

/** TV: the film fills the screen behind the menu, with a row peeking in below and the first poster in focus. */
function Tv({ real, backdrop }: Props) {
  return (
    <>
      <Backdrop src={backdrop} />
      <div className={styles.top}>
        <Logo />
        <nav className={styles.menu}>
          <span className={styles.on}>Home</span>
          <span>Movies</span>
          <span>Shows</span>
          <span>Libraries</span>
          <Icon name="search" />
        </nav>
        <i className={styles.me} />
      </div>
      <Feature backdrop={backdrop} blurb />
      <Row real={real} label="Continue watching" />
    </>
  );
}

/** Laptop: the web app, with the libraries in a sidebar and a search bar over the home screen. */
function Laptop({ real, backdrop }: Props) {
  const links = [
    ['home', 'Home'],
    ['movie', 'Movies'],
    ['show', 'Shows'],
    ['music', 'Music'],
    ['photo', 'Photos'],
    ['download', 'Downloads'],
  ] as const;
  return (
    <>
      <aside className={styles.side}>
        <Logo />
        {links.map(([icon, label], i) => (
          <span key={icon} className={i ? undefined : styles.on}>
            <Icon name={icon} />
            {label}
          </span>
        ))}
        <span className={styles.settings}>
          <Icon name="gear" />
          Settings
        </span>
      </aside>
      <div className={styles.main}>
        <div className={styles.top}>
          <span className={styles.search}>
            <Icon name="search" />
            Search movies, shows and people
          </span>
          <Icon name="cast" />
          <Icon name="bell" />
          <i className={styles.me} />
        </div>
        <div className={styles.banner}>
          <Backdrop src={backdrop} />
          <Feature backdrop={backdrop} blurb />
        </div>
        <Row real={real} label="Continue watching" />
        <Row real={real} label="Recently added" from={3} />
      </div>
    </>
  );
}

/** Tablet: status bar, a floating tab bar at the top, a wide featured card and a row off the edge. */
function Tablet({ real, backdrop }: Props) {
  return (
    <>
      <StatusBar date />
      <div className={styles.top}>
        <Logo />
        <nav className={styles.menu}>
          <span className={styles.on}>Home</span>
          <span>Movies</span>
          <span>Shows</span>
          <span>Libraries</span>
        </nav>
        <Icon name="search" />
        <i className={styles.me} />
      </div>
      <div className={styles.banner}>
        <Backdrop src={backdrop} />
        <Feature backdrop={backdrop} />
      </div>
      <Row real={real} label="Continue watching" />
      <Row real={real} label="Recently added" from={3} />
    </>
  );
}

/** Phone: status bar, title and icons, library chips, a tall featured card, a row off the edge and a tab bar. */
function Phone({ real, backdrop }: Props) {
  const tabs = [
    ['home', 'Home'],
    ['search', 'Search'],
    ['library', 'Libraries'],
    ['download', 'Downloads'],
  ] as const;
  return (
    <>
      <StatusBar />
      <div className={styles.top}>
        <Logo bare />
        <b>Home</b>
        <Icon name="cast" />
        <Icon name="download" />
        <i className={styles.me} />
      </div>
      <div className={styles.chips}>
        <span>Movies</span>
        <span>Shows</span>
        <span>Family</span>
        <span>Music</span>
      </div>
      <div className={styles.banner}>
        <Backdrop src={backdrop} />
        <Feature backdrop={backdrop} />
      </div>
      <Row real={real} label="Continue watching" />
      <nav className={styles.tabs}>
        {tabs.map(([icon, label], i) => (
          <span key={icon} className={i ? undefined : styles.on}>
            <Icon name={icon} />
            {label}
          </span>
        ))}
      </nav>
    </>
  );
}

/** The folded V from the logo (same shape as the ticker separator), with the name beside it unless `bare` */
const Logo = ({ bare }: { bare?: boolean }) => (
  <span className={styles.logo}>
    <i className={styles.v} />
    {!bare && <b>Varro</b>}
  </span>
);

/** The featured film's backdrop, over the made-up film's photo when there is none */
const Backdrop = ({ src }: { src?: string }) => (
  <div className={styles.backdrop}>{src && <Image src={src} alt="" fill sizes="100vw" />}</div>
);

function StatusBar({ date }: { date?: boolean }) {
  return (
    <div className={styles.status}>
      <b>9:41{date && <span> Mon 21 Dec</span>}</b>
      {!date && <i className={styles.island} />}
      <svg viewBox="0 0 66 12">
        <path d="M1 8h3v4H1zm4.5-2h3v6h-3zM10 3.5h3V12h-3zM14.5 1h3v11h-3zM28 12l-2.2-2.6a3.4 3.4 0 0 1 4.4 0zm-4.6-5.4a7 7 0 0 1 9.2 0l-1.4 1.6a5 5 0 0 0-6.4 0zM21 3.8a10.6 10.6 0 0 1 14 0l-1.4 1.6a8.5 8.5 0 0 0-11.2 0zM43 3h15v6H43z" />
        <rect x="41" y="1" width="21" height="10" rx="2.8" />
      </svg>
    </div>
  );
}

function Feature({ backdrop, blurb }: { backdrop?: string; blurb?: boolean }) {
  return (
    <div className={styles.feature}>
      <b>{backdrop ? FEATURED.title : 'Neon Tide'}</b>
      {backdrop && (
        <small>
          {FEATURED.year} &bull; {FEATURED.genre} &bull; {FEATURED.runtime}
          <em>4K</em>
          <em>HDR</em>
        </small>
      )}
      {blurb && backdrop && (
        <p>
          A jazz pianist and an actress chasing her break fall in love in Los Angeles, one season at a time.
        </p>
      )}
      <div className={styles.buttons}>
        <span>
          <Icon name="play" />
          Play
        </span>
        <span>
          <Icon name="plus" />
          My List
        </span>
      </div>
    </div>
  );
}

/** A labelled row of posters running off the edge; the ones in progress (`from` 0) carry a progress bar */
function Row({ real, label, from = 0 }: { real: string[]; label: string; from?: number }) {
  const order = ROW.map((_, i) => (i + from) % ROW.length);
  return (
    <>
      <p className={styles.label}>
        {label} <i>&rsaquo;</i>
      </p>
      <div className={styles.row}>
        {order.map((n, i) => (
          <div key={i} className={styles.card}>
            <Poster {...ROW[n]} image={real[n]} />
            {!from && i < 3 && (
              <span className={styles.progress}>
                <i style={{ width: `${[68, 34, 82][i]}%` }} />
              </span>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
