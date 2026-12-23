import { CREATE_BUSINESS_FIELDS } from "@/lib/businesses/schema";
import type { BusinessCsvResult } from "@/lib/business-csv/parser";

/** Shared read-only review; confirmation belongs to the authenticated flow. */
export function CsvReview({ result }: { result: Extract<BusinessCsvResult, { ok: true }> }) {
  return <section aria-label="CSV review" className="space-y-4">
      <h3 className="section-heading">Normalized valid records</h3>
      <div className="overflow-x-auto" role="region" aria-label="Valid business records" tabIndex={0}><table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Valid unique business records</caption>
        <thead><tr>{["Record", ...CREATE_BUSINESS_FIELDS].map(field => <th className="border p-2" scope="col" key={field}>{field}</th>)}</tr></thead>
        <tbody>{result.rows.map(row => <tr key={row.record}><th scope="row" className="border p-2">{row.record}</th>{CREATE_BUSINESS_FIELDS.map(field => <td className="max-w-xs break-words border p-2" key={field}>{row.data[field] ?? "—"}</td>)}</tr>)}</tbody>
      </table></div>
      <h3 className="section-heading">Invalid records</h3>
      {result.invalidRows.length ? <ul>{result.invalidRows.map(row => <li key={row.record}>Record {row.record}<ul>{Object.entries(row.fields).map(([field, messages]) => <li key={field}>{field}: {messages.join(" ")}</li>)}</ul></li>)}</ul> : <p>No invalid records.</p>}
      <h3 className="section-heading">Duplicate records</h3>
      {result.duplicates.length ? <ul>{result.duplicates.map(row => <li key={row.record}>Record {row.record} duplicates record {row.firstRecord}.</li>)}</ul> : <p>No duplicates.</p>}
      <p className="text-sm text-slate-600">Record 1 is the first record after the header. Blank records still occupy record numbers. Duplicates compare all normalized fields within this file only.</p>
    </section>;
}
