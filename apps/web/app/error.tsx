"use client";

import Link from "next/link";
import styles from "./error-pages.module.css";

export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <div className={styles.brand}>Weblix</div>
        <h1 className={styles.heading}>Something went wrong</h1>
        <p className={styles.copy}>This page could not load. Please try again or return home.</p>
        <div className={styles.actions}>
          <button className={`${styles.button} ${styles.buttonPrimary}`} type="button" onClick={retry}>Try again</button>
          <Link className={`${styles.link} ${styles.secondaryLink}`} href="/">Return home</Link>
        </div>
      </div>
    </main>
  );
}
