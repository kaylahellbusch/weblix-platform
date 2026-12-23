import Link from "next/link";
import styles from "./error-pages.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <div className={styles.brand}>Weblix</div>
        <h1 className={styles.heading}>Page not found</h1>
        <p className={styles.copy}>We could not find the page you were looking for.</p>
        <div className={styles.actions}>
          <Link className={styles.link} href="/">Return home</Link>
        </div>
      </div>
    </main>
  );
}
