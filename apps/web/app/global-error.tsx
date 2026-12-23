"use client";

import "./globals.css";
import styles from "./error-pages.module.css";

export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <main className={styles.globalPage}>
          <div className={styles.panel}>
            <h1 className={styles.heading}>Something went wrong</h1>
            <p className={styles.copy}>Please try again.</p>
            <div className={styles.actions}>
              <button className={`${styles.button} ${styles.buttonPrimary}`} type="button" onClick={retry}>Try again</button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
