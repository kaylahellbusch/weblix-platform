import type { Metadata } from "next";
import styles from "../error-pages.module.css";
import { NeutralTitle } from "./neutral-title";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function PublicSiteNotFound() {
  return (
    <main className={styles.neutralPage}>
      <NeutralTitle title="Page not found" />
      <div className={styles.panel}>
        <h1 className={styles.heading}>Page not found</h1>
        <p className={styles.copy}>This page could not be found.</p>
      </div>
    </main>
  );
}
