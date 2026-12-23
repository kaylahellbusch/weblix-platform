"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { PublishingFormState } from "@/lib/businesses/form-state";
import { publishBusinessAction } from "./actions";

type WebsiteStatusProps = {
  businessId: string;
  published: boolean;
  subdomain: string | null;
  address: string;
  publicUrl: string | null;
  detailsHref: string;
  contentHref: string;
  variant: "card" | "bar";
};

const initialState: PublishingFormState = {};

export function WebsiteStatus({
  businessId,
  published,
  subdomain,
  address,
  publicUrl,
  detailsHref,
  contentHref,
  variant,
}: WebsiteStatusProps) {
  const [state, action, pending] = useActionState(
    publishBusinessAction.bind(null, businessId),
    initialState,
  );
  const submittedSubdomain = state.values?.subdomain ?? subdomain ?? "";
  const showSubdomainField = !published && !subdomain || Boolean(state.fieldErrors?.subdomain);
  const unreachable = published && !publicUrl;
  const status = published ? "Published" : "Draft";

  const publishForm = (
    <form action={action} className="website-status-form">
      {published ? null : <input type="hidden" name="published" value="on" />}
      {showSubdomainField ? (
        <div className="website-status-subdomain">
          <label htmlFor={`${variant}-subdomain`}>Subdomain</label>
          <input
            id={`${variant}-subdomain`}
            name="subdomain"
            defaultValue={submittedSubdomain}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={Boolean(state.fieldErrors?.subdomain)}
            aria-describedby={`${variant}-subdomain-help${state.fieldErrors?.subdomain ? ` ${variant}-subdomain-error` : ""}`}
          />
          <p id={`${variant}-subdomain-help`}>3–40 lowercase letters, digits and single hyphens. No leading or trailing hyphen.</p>
          {state.fieldErrors?.subdomain ? <p id={`${variant}-subdomain-error`} className="text-red-700">{state.fieldErrors.subdomain}</p> : null}
        </div>
      ) : subdomain ? <input type="hidden" name="subdomain" value={subdomain} readOnly /> : null}
      <button type="submit" className="bg-slate-900 px-4 py-2 text-white" disabled={pending}>
        {pending ? "Publishing..." : "Publish"}
      </button>
    </form>
  );

  const unpublishForm = (
    <form action={action}>
      <button type="submit" className="secondary" disabled={pending}>
        {pending ? "Unpublishing..." : "Unpublish"}
      </button>
    </form>
  );

  const statusContent = (
    <>
      <p className="website-status-line"><strong>Status</strong> {status}</p>
      <p className="website-status-line"><strong>Address</strong> {address}</p>
      {unreachable ? <p className="website-status-warning">Marked published, but public website addresses are not set up yet, so it is not reachable.</p> : null}
      {state.formError ? <p role="alert" className="website-status-error">{state.formError}</p> : null}
    </>
  );

  if (variant === "bar") {
    return (
      <section className="preview-status-bar" aria-label="Website preview controls">
        <div className="preview-status-copy">
          <Link href={contentHref} className="secondary">Back to editing</Link>
          <span><strong>{status}</strong> · {address}</span>
          {unreachable ? <span className="website-status-warning">Marked published, but public website addresses are not set up yet, so it is not reachable.</span> : null}
          {state.formError ? <p role="alert" className="website-status-error">{state.formError}</p> : null}
        </div>
        <div className="preview-status-actions">
          {!published && subdomain ? publishForm : null}
          {!published && !subdomain ? <Link href={detailsHref} className="secondary">Choose an address to publish</Link> : null}
          {published && publicUrl ? <a href={publicUrl} target="_blank" rel="noreferrer" className="secondary">View site</a> : null}
          {published ? unpublishForm : null}
        </div>
      </section>
    );
  }

  return (
    <section className="website-status-card" aria-labelledby="website-status-title">
      <div className="website-status-heading">
        <div><h2 id="website-status-title">Website</h2>{statusContent}</div>
        <Link href={`/admin/businesses/${businessId}/preview`} className="secondary">Preview website</Link>
      </div>
      <div className="website-status-actions">
        {!published ? publishForm : null}
        {published && publicUrl ? <a href={publicUrl} target="_blank" rel="noreferrer" className="secondary">View site</a> : null}
        {published ? unpublishForm : null}
      </div>
    </section>
  );
}
