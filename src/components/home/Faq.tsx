import { FAQ } from '@/data/faq';

import styles from './Faq.module.css';

export default function Faq() {
  return (
    <section id="faq" className="section">
      <p className="eyebrow" data-reveal>
        Questions
      </p>
      <h2 data-reveal>FAQ</h2>
      <div className={styles.faq} data-reveal="group">
        {FAQ.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
