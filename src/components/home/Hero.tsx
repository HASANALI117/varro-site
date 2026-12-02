import Image from 'next/image';

import back from '@/assets/art/hero-back.jpg';
import palmLeft from '@/assets/art/hero-palm-left.webp';
import palmRight from '@/assets/art/hero-palm-right.webp';
import buttons from '@/components/ui/buttons.module.css';

import Glints from './Glints';
import styles from './Hero.module.css';

const v = (i: number) => ({ '--i': i }) as React.CSSProperties;

/** The folded V of the logo, and the box around it that the window and its edge light share */
const V = 'M10 10 L395 307 780 10 V385 L395 680 10 385 Z';
const V_BOX = '-300 -135 1390 1210';

/**
 * "Through the V": the camera flies through a V-shaped window into the bay, VARRO rises behind the palms and
 * splits, the headline slides in. The bay is the hero photo cut into two depths (sky and sea; the two palms),
 * so the palms slide past faster than the sky.
 */
export default function Hero() {
  return (
    <section id="top" className={`${styles.hero} bleed`} data-scene data-hero aria-labelledby="heroTitle">
      <div className={styles['hero-stage']}>
        {/* Far: sky, sun and sea, with a glow on the sun and glints on its reflection */}
        <div className={styles.dusk}>
          <div className={`${styles.scene} ${styles.far}`}>
            {/* shown as wide as the screen, or 16/9 of its height on portrait screens, then pushed in a little */}
            <Image src={back} alt="" fill preload sizes="max(112vw, 200vh)" />
            <i className={styles.bloom} />
            <Glints className={styles.glints} />
          </div>
        </div>

        <div className={styles['hero-scrim']} aria-hidden="true" />

        <p className={styles['hero-word']} aria-hidden="true">
          {[...'VARRO'].map((letter, i) => (
            <span key={i} style={{ '--i': i - 2, '--d': Math.abs(i - 2) } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </p>

        {/* Near: the palms, in front of the wordmark. Tall phones never see them, so they get the smallest file. */}
        <div className={styles.fore} aria-hidden="true">
          <div className={`${styles.scene} ${styles.near}`}>
            <Image
              className={`${styles.palm} ${styles['palm-left']}`}
              src={palmLeft}
              alt=""
              loading="eager"
              sizes="(max-aspect-ratio: 7/10) 1px, max(43vw, 76vh)"
            />
            <Image
              className={`${styles.palm} ${styles['palm-right']}`}
              src={palmRight}
              alt=""
              loading="eager"
              sizes="(max-aspect-ratio: 7/10) 1px, max(45vw, 79vh)"
            />
          </div>
        </div>
        <div className={styles['hero-ink']} aria-hidden="true" />

        <div className={styles['v-zoom']} aria-hidden="true">
          <svg
            className={styles['v-window']}
            viewBox={V_BOX}
            preserveAspectRatio="xMidYMid meet"
            focusable="false"
          >
            <path
              className={styles['v-ink']}
              fillRule="evenodd"
              d={`M-30000 -30000H30790V30690H-30000Z ${V}`}
            />
          </svg>
          {/* The edge light of the Varro logo: the V lit from behind, a hot rim with a halo outside it, pink on
              the left and peach on the right. A layer of its own, so the zoom only scales it and the blur is
              drawn once. Three boxes, one job each: this one follows the scroll, .v-wipe lights it from the top
              down on load, .v-glow breathes. */}
          <div className={`${styles['v-window']} ${styles['v-light']}`}>
            <div className={styles['v-wipe']}>
              <svg
                className={styles['v-glow']}
                viewBox={V_BOX}
                preserveAspectRatio="xMidYMid meet"
                focusable="false"
              >
                <defs>
                  <linearGradient id="vHalo" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="780" y2="0">
                    <stop offset="0" stopColor="#ff4fd8" />
                    <stop offset=".5" stopColor="#ff6aa6" />
                    <stop offset="1" stopColor="#ffa35c" />
                  </linearGradient>
                  <linearGradient id="vRim" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="780" y2="0">
                    <stop offset="0" stopColor="#ffd3f7" />
                    <stop offset="1" stopColor="#ffe5cc" />
                  </linearGradient>
                  {/* a bright glow close to the edge over a wide, soft one */}
                  <filter id="vBloom" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="near" />
                    <feGaussianBlur in="SourceGraphic" stdDeviation="30" />
                    <feComponentTransfer result="far">
                      <feFuncA type="linear" slope="2.4" />
                    </feComponentTransfer>
                    <feMerge>
                      <feMergeNode in="far" />
                      <feMergeNode in="near" />
                    </feMerge>
                  </filter>
                  {/* the halo only spills outwards, onto the ink, as light from behind a solid shape does */}
                  <mask id="vOutside" maskUnits="userSpaceOnUse" x="-300" y="-135" width="1390" height="1210">
                    <rect x="-300" y="-135" width="1390" height="1210" fill="#fff" />
                    <path d={V} />
                  </mask>
                </defs>
                <path className={styles['v-halo']} d={V} filter="url(#vBloom)" mask="url(#vOutside)" />
                <path className={styles['v-rim']} d={V} />
              </svg>
            </div>
          </div>
        </div>

        <div className={styles['hero-copy']}>
          <h1 id="heroTitle">
            {['Your movies.', 'Your server.', 'Everywhere.'].map((text, i) => (
              <span key={i} className="line" style={v(i)}>
                <span>{text}</span>
              </span>
            ))}
          </h1>
          <p className="lead">
            Varro turns the computer at home into your own streaming service. Free on every screen in the
            house, and with you everywhere once you upgrade.
          </p>
          <div className="actions">
            <a className={buttons.btn} href="#plans">
              See plans
            </a>
            <a
              className={`${buttons.btn} ${buttons['btn-ghost']}`}
              href={process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:8096/web/'}
            >
              Open Varro
            </a>
          </div>
        </div>

        <div className={styles['hero-bar']}>
          <p className={styles['hero-bar-title']}>
            <strong>Free at home</strong>
            <span>Your own streaming service</span>
          </p>
          <a className={buttons.btn} href="#plans">
            See plans
          </a>
          <p className={styles['hero-bar-devices']}>TV &middot; Phone &middot; Tablet &middot; Browser</p>
        </div>
        <a className={styles['scroll-cue']} href="#about" aria-label="Scroll down" />
      </div>
    </section>
  );
}
