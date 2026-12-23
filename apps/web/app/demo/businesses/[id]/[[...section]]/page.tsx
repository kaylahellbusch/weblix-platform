import Link from "next/link";
import { notFound } from "next/navigation";
import { demoBusinesses } from "@/lib/demo/fixtures";

export default async function DemoBusinessPage({ params }: { params: Promise<{ id: string; section?: string[] }> }) {
  const { id, section } = await params;
  const business = demoBusinesses.find(item => item.id === id);
  if (!business || (section && (section.length !== 1 || section[0] !== "content"))) notFound();
  const content = section?.[0] === "content";
  const fields = [["Business name", business.name], ["Industry", business.industry], ["Phone", business.phone], ["Email", business.email], ["Website", business.website], ["City", business.city], ["State", business.state]];
  const examples = [["Homepage", [["Headline", business.content.headline]]], ["Introduction", [["Introduction", business.content.introduction]]], ["Services", business.content.services.map(service => [service.title, service.description])], ["Service areas", business.content.serviceAreas.map(area => ["Service area", area])]] as const;
  return <>
    <Link className="editor-back" href="/demo">← Back to Businesses</Link>
    <header className="editor-header"><div><h1>{business.name}</h1><h2 className="editor-subtitle">{content ? "Content example" : "Business details"}</h2></div></header>

    <p className="demo-explanation">Read-only synthetic example. Signed-in users can edit and save their own details and content. This demo has no live preview, publishing, or save action.</p>
    {content ? <div className="demo-content">{examples.map(([title, entries], index) => <section className="editor-panel" key={title} aria-labelledby={`section-${index}`}><div className="panel-heading"><span className="section-number" aria-hidden="true">{index + 1}</span><h2 id={`section-${index}`}>{title}</h2></div><dl className="panel-fields">{entries.map(([label, value], i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>)}</div>
      : <dl className="editor-panel demo-details">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || <><span aria-hidden="true">—</span><span className="sr-only">Not provided</span></>}</dd></div>)}</dl>}
  </>;
}
