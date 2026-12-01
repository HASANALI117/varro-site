import styles from './Glints.module.css';

/**
 * Glints on water: bright streaks seen through a second, moving layer of gaps, so they flicker.
 * The caller places and masks it with `className`. It moves while an ancestor scene is .live.
 */
export default function Glints({ className }: { className: string }) {
  return (
    <i className={`${styles.glints} ${className}`}>
      <i />
      <i />
    </i>
  );
}
