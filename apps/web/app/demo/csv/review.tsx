"use client";
import { useState } from "react";
import { CsvReview } from "@/app/ui/csv-review";
import { MAX_CSV_BYTES, parseBusinessCsv, type BusinessCsvResult } from "@/lib/business-csv/parser";
import { demoCsv } from "@/lib/demo/fixtures";

export function DemoCsv() {
  const [csv, setCsv] = useState(demoCsv);
  const [result, setResult] = useState<BusinessCsvResult>();
  return <div className="space-y-4">
    <p>Illustrates validation before a signed-in CSV import. Use fictional data only. Text is validated locally, never uploaded. Confirmation and saving are available only in your authenticated workspace.</p>
    <form className="editor-panel space-y-3" onSubmit={event => { event.preventDefault(); setResult(parseBusinessCsv(new TextEncoder().encode(csv))); }}>
      <label htmlFor="demo-csv">CSV text</label>
      <p id="demo-csv-help">Use the sample or paste synthetic CSV. Required headers: name, industry. Optional: phone, email, website, city, state. Limit: 1 MiB and 500 records. Exact duplicates are checked within this text only.</p>
      <textarea id="demo-csv" aria-describedby="demo-csv-help" rows={8} value={csv} onChange={event => { setCsv(event.target.value); setResult(undefined); }} />
      <div className="editor-actions"><button type="submit" className="bg-slate-900 px-4 py-2 text-white">Review CSV</button><button type="button" className="secondary" onClick={() => { setCsv(demoCsv); setResult(undefined); }}>Restore sample</button></div>
    </form>
    <div role="status">{result?.ok ? `${result.counts.valid} valid, ${result.counts.invalid} invalid, ${result.counts.duplicate} duplicate records. Demo only: nothing has been imported.` : null}</div>
    {result && !result.ok && <p role="alert">CSV could not be reviewed: {result.error.replaceAll("_", " ")}. Check the headers, quoting and row lengths, and try again with up to {MAX_CSV_BYTES / 1024 / 1024} MiB and 500 records.</p>}
    {result?.ok && <CsvReview result={result} />}
  </div>;
}
