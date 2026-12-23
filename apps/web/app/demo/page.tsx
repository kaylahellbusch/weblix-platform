import Link from "next/link";
import { BusinessViews } from "@/app/admin/business-views";
import { demoBusinesses } from "@/lib/demo/fixtures";

export default function DemoPage() {
  return <section className="business-page">
    <div className="page-heading"><div><h1>Your businesses</h1><p className="page-description">Explore three fictional clients. In your signed-in workspace, you can add and edit your own.</p></div><Link href="/demo/csv" className="secondary">Try CSV review</Link></div>
    <BusinessViews businesses={demoBusinesses} demo />
  </section>;
}
