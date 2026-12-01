import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        Varro is a personal media server for Varro at , built on the open-source Jellyfin media
        server. Checkout is a demo: no real payments are taken.
      </p>
    </footer>
  );
}
