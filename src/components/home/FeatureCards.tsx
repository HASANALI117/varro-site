import Image from 'next/image';

import { FEATURES } from '@/data/features';

import styles from './FeatureCards.module.css';

/** Feature cards: each one slides up and stacks over the last, which steps back and dims. */
export default function FeatureCards() {
  return (
    <section id="features" className={styles.cards} aria-labelledby="featuresTitle">
      <div className={styles['cards-head']}>
        <p className="eyebrow" data-reveal>
          Varro Remote and Varro Pass
        </p>
        <h2 id="featuresTitle" data-reveal>
          More when you want it
        </h2>
      </div>
      {FEATURES.map((f, n) => (
        <article
          key={f.title}
          className={styles.card}
          data-scene
          data-stack
          style={{ '--n': n } as React.CSSProperties}
        >
          {/* object-fit: cover in a card up to 1200px wide and min(74vh, 720px) tall; 16:9 photos */}
          <Image
            className={styles['card-photo']}
            src={f.image}
            alt=""
            fill
            sizes="max(min(100vw, 1200px), min(132vh, 1280px))"
          />
          <div className={styles['card-body']}>
            <span className="tag">{f.tag}</span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
