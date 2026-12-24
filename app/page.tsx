import styles from './page.module.css';

/** página provisória: o site completo está na branch `site-completo` */
export default function Home() {
  return (
    <main className={styles.stage}>
      <h1 className={`wordmark ${styles.mark}`}>flst</h1>
    </main>
  );
}
