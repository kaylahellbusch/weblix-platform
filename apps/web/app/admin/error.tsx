"use client";

import Link from "next/link";
import styles from "../error-pages.module.css";

export default function AdminError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <section className={styles.workspaceFallback}>
      <div className={styles.panel}>
        <div className={styles.brand}>Weblix workspace</div>
        <h1 className={styles.heading}>Something went wrong</h1>
        <p className={styles.copy}>We could not load this workspace page. Please try again.</p>
        <div className={styles.actions}>
          <button className={`${styles.button} ${styles.buttonPrimary}`} type="button" onClick={retry}>Try again</button>
          <Link className={`${styles.link} ${styles.secondaryLink}`} href="/admin">Back to workspace</Link>
        </div>
      </div>
    </section>
  );
}
