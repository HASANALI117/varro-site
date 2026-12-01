import styles from './Manifesto.module.css';

const BEFORE =
  'You already own the films. The shows. The music. The home videos from every birthday. Varro turns the computer at home into';
const EM = 'your own streaming service';
const AFTER =
  ', with posters, profiles and a player on every screen. Free in your house. With you everywhere when you upgrade.';

const split = (text: string) => text.split(/(\s+)/).filter(Boolean);
const COUNT = [BEFORE, EM, AFTER].flatMap(split).filter((part) => part.trim()).length;

/** Each word gets its place in the paragraph (--t, 0..1) and lights up as you scroll past. */
export default function Manifesto() {
  let n = 0;
  const words = (text: string) =>
    split(text).map((part, i) =>
      part.trim() ? (
        <span key={i} className="w" style={{ '--t': (n++ / COUNT).toFixed(3) } as React.CSSProperties}>
          {part}
        </span>
      ) : (
        part
      ),
    );

  return (
    <section id="about" className={styles.manifesto} data-scene="pass" aria-label="Why Varro">
      <p className="eyebrow">Why Varro</p>
      <p className={styles['manifesto-text']}>
        {words(BEFORE)} <em>{words(EM)}</em>
        {words(AFTER)}
      </p>
    </section>
  );
}
