import Link from "next/link";
import styles from "../error-pages.module.css";

export default function AdminNotFound() {
  return (
    <section className={styles.workspaceFallback}>
      <div className={styles.panel}>
        <div className={styles.brand}>Weblix workspace</div>
        <h1 className={styles.heading}>Page not found</h1>
        <p className={styles.copy}>We could not find that workspace page.</p>
        <div className={styles.actions}>
          <Link className={styles.link} href="/admin">Back to workspace</Link>
        </div>
      </div>
    </section>
  );
}
