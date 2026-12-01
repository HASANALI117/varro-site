import Image from 'next/image';

import back from '@/assets/art/hero-back.jpg';
import palmLeft from '@/assets/art/hero-palm-left.webp';
import palmRight from '@/assets/art/hero-palm-right.webp';
import buttons from '@/components/ui/buttons.module.css';

import Glints from './Glints';
import styles from './Hero.module.css';

const v = (i: number) => ({ '--i': i }) as React.CSSProperties;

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
            viewBox="-300 -135 1390 1210"
            preserveAspectRatio="xMidYMid meet"
            focusable="false"
          >
            <defs>
              <linearGradient id="vLine" x1="0" y1="0" x2="0.2" y2="1">
                <stop offset="0" stopColor="#4061cc" />
                <stop offset=".45" stopColor="#df40bc" />
                <stop offset=".75" stopColor="#ff609e" />
                <stop offset="1" stopColor="#ffb347" />
              </linearGradient>
            </defs>
            <path
              className={styles['v-ink']}
              fillRule="evenodd"
              d="M-30000 -30000H30790V30690H-30000Z M10 10 L395 307 780 10 V385 L395 680 10 385 Z"
            />
            <path
              className={styles['v-line']}
              pathLength={1}
              d="M395 307 L780 10 V385 L395 680 10 385 V10 Z"
            />
          </svg>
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
