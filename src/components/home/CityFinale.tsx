import Image from 'next/image';
import Link from 'next/link';

import city from '@/assets/art/city.jpg';
import buttons from '@/components/ui/buttons.module.css';
import { CITY_LIGHTS } from '@/data/cityLights';

import styles from './CityFinale.module.css';
import Glints from './Glints';

/** Dusk city: an inset photo opens to full-bleed, then the closing line. The skyline twinkles while it is on screen. */
export default function CityFinale() {
  return (
    <section className={`${styles.city} bleed`} data-scene data-on="0.55" aria-labelledby="cityTitle">
      <div className={styles['city-stage']}>
        <div className={styles['city-frame']}>
          <div className={styles['city-scene']}>
            {/* shown as wide as the screen, or twice its height on narrower screens, then pushed in */}
            <Image src={city} alt="" fill sizes="max(132vw, 264vh)" />
            {CITY_LIGHTS.map((shadows, g) => (
              <i
                key={g}
                className={styles.lights}
                style={{ boxShadow: shadows, '--g': g } as React.CSSProperties}
              />
            ))}
            <i className={styles.beacon} />
            <Glints className={styles.glints} />
          </div>
        </div>
        <div className={styles['city-copy']}>
          <h2 id="cityTitle">
            {['Lights down.', 'Varro up.'].map((text, i) => (
              <span key={i} className="line" style={{ '--i': i } as React.CSSProperties}>
                <span>{text}</span>
              </span>
            ))}
          </h2>
          <div className="actions">
            <Link className={buttons.btn} href="/#plans">
              Get Varro Pass
            </Link>
            <a
              className={`${buttons.btn} ${buttons['btn-ghost']}`}
              href={process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:8096/web/'}
            >
              Open Varro
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
