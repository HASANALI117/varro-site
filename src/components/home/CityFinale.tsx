import Image from 'next/image';
import Link from 'next/link';

import city from '@/assets/art/city.jpg';
import buttons from '@/components/ui/buttons.module.css';

import styles from './CityFinale.module.css';

/** Dusk city: an inset photo opens to full-bleed, then the closing line. */
export default function CityFinale() {
  return (
    <section className={`${styles.city} bleed`} data-scene data-on="0.55" aria-labelledby="cityTitle">
      <div className={styles['city-stage']}>
        <div className={styles['city-frame']}>
          {/* object-fit: cover on a 2:1 photo: as wide as the screen, or twice its height on narrower screens */}
          <Image src={city} alt="" fill sizes="max(100vw, 200vh)" />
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
