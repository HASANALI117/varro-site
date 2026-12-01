import AppMockup from './AppMockup';
import styles from './Screens.module.css';

const DEVICES = ['tv', 'laptop', 'tablet', 'phone'] as const;

/** Every screen: the TV fills the view, then shrinks into a line-up as the others slide in. */
export default function Screens() {
  return (
    <section className={`${styles.screens} bleed`} data-scene aria-labelledby="screensTitle">
      <div className={styles['screens-stage']}>
        <div className={styles['screens-copy']}>
          <p className="eyebrow">Free on every screen</p>
          <h2 id="screensTitle">Plays on everything</h2>
        </div>
        <div className={styles.devices} aria-hidden="true">
          {DEVICES.map((device) => (
            <div key={device} className={`${styles.dev} ${styles[`dev-${device}`]}`}>
              <div className={styles.screen}>
                <AppMockup device={device} />
              </div>
            </div>
          ))}
        </div>
        <p className={styles['screens-note']}>
          TV, phone, tablet and browser. Unlimited libraries and a profile for everyone in the family.
        </p>
      </div>
    </section>
  );
}
