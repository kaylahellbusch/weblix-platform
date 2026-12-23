"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BusinessNav } from "@/app/ui/business-nav";
import { Icon } from "@/app/ui/ui-icon";
import { demoBusinesses } from "@/lib/demo/fixtures";

export function DemoNavigation() {
  const pathname = usePathname();
  const business = demoBusinesses.find(item => pathname.startsWith(`/demo/businesses/${item.id}`));
  if (business) return <div className="business-bar">
    <Link href="/demo" className="editor-back"><Icon name="back" /><span className="editor-back-label">Back to Businesses</span></Link>
    <div className="business-context"><p className="business-context-name"><span aria-hidden="true">{business.name.slice(0, 1)}</span>{business.name}</p>
      <BusinessNav id={business.id} name={business.name} basePath="/demo" showSettings={false} />
    </div>
  </div>;
  const links = <nav className="workspace-nav" aria-label="Demo workspace"><Link href="/demo" aria-current={pathname === "/demo" ? "page" : undefined}><Icon name="business" />Businesses</Link><Link href="/demo/csv" aria-current={pathname === "/demo/csv" ? "page" : undefined}><Icon name="content" />CSV review</Link></nav>;
  return <><div className="desktop-nav">{links}</div><details className="mobile-nav" key={pathname} onKeyDown={event => { if (event.key === "Escape") { event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); } }}><summary>Demo menu: {pathname === "/demo/csv" ? "CSV review" : "Businesses"}</summary>{links}</details></>;
}
