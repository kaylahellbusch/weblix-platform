import Link from "next/link";
import styles from "../error-pages.module.css";

export default function DemoNotFound() {
  return (
    <section className={styles.workspaceFallback}>
      <div className={styles.panel}>
        <div className={styles.brand}>Demo mode</div>
        <h1 className={styles.heading}>Page not found</h1>
        <p className={styles.copy}>We could not find that demo page.</p>
        <div className={styles.actions}>
          <Link className={styles.link} href="/demo">Back to demo</Link>
        </div>
      </div>
    </section>
  );
}
