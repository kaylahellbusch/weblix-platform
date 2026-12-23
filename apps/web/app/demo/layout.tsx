import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/app/ui/brand";
import { DemoNavigation } from "./navigation";
import "./demo.css";

export default function DemoLayout({ children }: { children: ReactNode }) {
  return <div className="workspace demo-workspace">
    <a className="skip-link" href="#workspace-content">Skip to content</a>
    <aside className="workspace-sidebar">
      <Link href="/" aria-label="Weblix home"><Brand /></Link>
      <DemoNavigation />
      <p className="field-help">Demo mode · Fictional data<br /><Link href="/login">Log in to your workspace</Link></p>
    </aside>
    <main id="workspace-content" className="workspace-content" tabIndex={-1}>
      <div className="demo-notice"><strong>Demo mode</strong><p>Fictional businesses and read-only content examples. CSV stays in browser memory. Nothing is saved or imported. Reload restores the current page’s initial state. Reset demo returns to the business grid and clears your review. Navigating away clears the current page’s changes.</p><a href="/demo" className="secondary">Reset demo</a></div>
      {children}
    </main>
  </div>;
}
