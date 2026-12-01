import { Fragment } from 'react';

import styles from './Ticker.module.css';

const ROWS = [
  [
    'Stream at home',
    'Every screen',
    'Watch anywhere',
    'Offline downloads',
    "Kids' profiles",
    'Automatic backup',
  ],
  ['Movies', 'Shows', 'Music', 'Home videos', 'One library', 'Your server'],
];

/** Two rows drifting in opposite directions. Each row is rendered twice so it loops by sliding half its width. */
export default function Ticker() {
  return (
    <div className={styles.ticker} data-scene aria-hidden="true">
      {ROWS.map((words, r) => (
        <div key={r} className={r ? `${styles['ticker-row']} ${styles['ticker-alt']}` : styles['ticker-row']}>
          <div className={styles['ticker-track']}>
            {[...words, ...words].map((word, i) => (
              <Fragment key={i}>
                <span>{word}</span>
                <i />
              </Fragment>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
