"use client";

import styles from "../error-pages.module.css";
import { NeutralTitle } from "./neutral-title";

export default function PublicSiteError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className={styles.neutralPage}>
      <NeutralTitle title="Something went wrong" />
      <div className={styles.panel}>
        <h1 className={styles.heading}>Something went wrong</h1>
        <p className={styles.copy}>This page could not load. Please try again.</p>
        <div className={styles.actions}>
          <button className={`${styles.button} ${styles.buttonPrimary}`} type="button" onClick={retry}>Try again</button>
        </div>
      </div>
    </main>
  );
}
