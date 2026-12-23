"use client";

import Link from "next/link";
import { useUnsavedChanges } from "@/app/ui/use-unsaved-changes";
import { useActionState, useEffect, useRef, useState, type SetStateAction } from "react";
import type { WebsiteContent } from "@/lib/website-content/schema";
import type { ContentFormState } from "@/lib/website-content/form-state";
import { createStarterDraft, isRoofingIndustry, roofingStarterServices, type StarterDraftBusiness } from "@/lib/website-content/starter-draft";
import { BRAND_COLORS } from "@/lib/website-content/brand-colors";

type Props = {
  business?: StarterDraftBusiness;
  businessName?: string;
  initialContent: WebsiteContent;
  action: (state: ContentFormState, formData: FormData) => Promise<ContentFormState>;
  cancelHref: string;
};

export function ContentForm({ business, businessName, initialContent, action: submitAction, cancelHref }: Props) {
  const [values, setDraftValues] = useState(initialContent);
  const [edited, setEdited] = useState(false);
  const [draftPanelOpen, setDraftPanelOpen] = useState(false);
  const [draftConfirmation, setDraftConfirmation] = useState(false);
  const [selectedServiceIds, setSelectedServiceIds] = useState(() => new Set<string>());
  const [introductionOpen, setIntroductionOpen] = useState(false);
  const draftButtonRef = useRef<HTMLButtonElement>(null);
  const draftPanelRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLParagraphElement>(null);
  const draftBusiness = business ?? { name: businessName ?? "", industry: "" };
  function setValues(next: SetStateAction<WebsiteContent>) {
    setEdited(true);
    setDraftValues(next);
  }
  const [state, action, pending] = useActionState(async (previous: ContentFormState, data: FormData) => {
    const result = await submitAction(previous, data);
    if (result.saved) setEdited(false);
    return result;
  }, {});
  const discardDialog = useUnsavedChanges(edited);
  const inputClass = "block w-full rounded border border-slate-300 p-2";
  const buttonClass = "rounded border border-slate-400 px-3 py-1 disabled:opacity-50";
  const errorFor = (path: string) => state.errors?.filter(error => error.path === path).map(error => error.message).join(" ");
  function error(path: string) {
    return errorFor(path) ? <p id={`${path}-error`} className="text-red-700">{errorFor(path)}</p> : null;
  }
  function accessibility(path: string) {
    return { "aria-invalid": Boolean(errorFor(path)), "aria-describedby": errorFor(path) ? `${path}-error` : undefined };
  }
  function move(list: "services" | "serviceAreas", index: number, direction: number) {
    setValues(current => {
      const items = [...current[list]];
      [items[index], items[index + direction]] = [items[index + direction], items[index]];
      return { ...current, [list]: items };
    });
  }
  useEffect(() => {
    if (!draftPanelOpen) return;
    draftPanelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) {
        setDraftPanelOpen(false);
        setDraftConfirmation(false);
        draftButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [draftPanelOpen, pending]);
  useEffect(() => {
    if (!draftConfirmation) return;
    const confirmation = confirmationRef.current;
    confirmation?.scrollIntoView?.({ block: "center" });
    confirmation?.focus();
  }, [draftConfirmation]);
  const hasContent = Boolean(values.headline?.trim() || values.introduction?.trim() || values.services.some(service => service.title.trim() || service.description.trim()) || values.serviceAreas.some(area => area.trim()));
  function closeDraftPanel() {
    setDraftPanelOpen(false);
    setDraftConfirmation(false);
    draftButtonRef.current?.focus();
  }
  function mergedStarterDraft(): WebsiteContent {
    const chosen = roofingStarterServices().filter(service => selectedServiceIds.has(service.id));
    const draft = createStarterDraft(draftBusiness, chosen);
    return {
      ...draft,
      ...(values.brandColor ? { brandColor: values.brandColor } : {}),
      services: draft.services.length ? draft.services : values.services,
      serviceAreas: draft.serviceAreas.length ? draft.serviceAreas : values.serviceAreas,
    };
  }
  function applyStarterDraft() {
    setValues(mergedStarterDraft());
    setIntroductionOpen(true);
    closeDraftPanel();
  }
  function fieldHasText(field: "headline" | "introduction" | "services" | "serviceAreas", content: WebsiteContent) {
    if (field === "headline" || field === "introduction") return Boolean(content[field]?.trim());
    return content[field].some(item => typeof item === "string" ? item.trim() !== "" : item.title.trim() !== "" || item.description.trim() !== "");
  }
  function confirmationText() {
    const merged = mergedStarterDraft();
    const fields = [
      ["headline", "headline"],
      ["introduction", "introduction"],
      ["services", "services"],
      ["serviceAreas", "service areas"],
    ] as const;
    const replaced = fields.filter(([field]) => fieldHasText(field, values) && JSON.stringify(values[field]) !== JSON.stringify(merged[field])).map(([, label]) => label);
    const kept = fields.filter(([field]) => fieldHasText(field, values) && JSON.stringify(values[field]) === JSON.stringify(merged[field])).map(([, label]) => label);
    const sentence = (verb: string, names: readonly string[]) => names.length ? `Existing ${names.join(", ")} will be ${verb}.` : "";
    return `${sentence("replaced", replaced)} ${sentence("kept", kept)}`.trim();
  }
  function confirmStarterDraft() {
    if (hasContent && !draftConfirmation) {
      setDraftConfirmation(true);
      return;
    }
    applyStarterDraft();
  }
  // Controlled fields retain the exact entered values after server errors.
  return <>
    <header className="editor-header">
      <div>{businessName ? <><h1>{businessName}</h1><h2 className="editor-subtitle">Edit website</h2></> : <h1>Edit website</h1>}</div>
      <div className="editor-actions">
        <Link href={cancelHref} className="secondary">Cancel</Link>
        <Link href={`${cancelHref}/preview`} className="secondary">Preview</Link>
        <button type="submit" form="website-content-form" disabled={pending || !edited} className="bg-slate-900 px-4 py-2 text-white disabled:opacity-50">{pending ? "Saving..." : "Save changes"}</button>
      </div>
    </header>
    <p className="editor-preview-note">Preview shows saved content only.</p>
    <button ref={draftButtonRef} type="button" className="secondary mb-4" disabled={pending} onClick={() => { setDraftConfirmation(false); setDraftPanelOpen(true); }}>Start with a draft</button>
    {draftPanelOpen && <div ref={draftPanelRef} role="dialog" aria-modal="false" aria-labelledby="starter-draft-title" tabIndex={-1} className="editor-panel mb-6">
      <div className="panel-heading">
        <span className="section-number" aria-hidden="true">✦</span>
        <div><h2 id="starter-draft-title">Start with a draft</h2><p>This is a starting point to check and edit before saving. Nothing is saved until you choose Save changes.</p></div>
      </div>
      {isRoofingIndustry(draftBusiness.industry) ? <fieldset disabled={pending} className="starter-service-options">
        <legend>Choose roofing services to include</legend>
        {roofingStarterServices().map(service => <label key={service.id} className="starter-service-option"><input type="checkbox" checked={selectedServiceIds.has(service.id)} onChange={event => setSelectedServiceIds(current => { const next = new Set(current); if (event.target.checked) next.add(service.id); else next.delete(service.id); return next; })} />{service.title}</label>)}
      </fieldset> : <p className="mt-3">Your headline, introduction, and entered city will be drafted. Add your own services.</p>}
      {draftConfirmation && <p ref={confirmationRef} tabIndex={-1} role="alert" className="starter-confirmation mt-3">{confirmationText()}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={pending} className="bg-slate-900 px-3 py-2 text-white disabled:opacity-50" onClick={confirmStarterDraft}>{draftConfirmation ? "Replace content" : "Confirm draft"}</button>
        <button type="button" disabled={pending} className="secondary disabled:opacity-50" onClick={closeDraftPanel}>{draftConfirmation ? "Keep editing" : "Cancel"}</button>
      </div>
    </div>}
    <form id="website-content-form" action={action} className="content-editor-form">
    {state.saved && !edited && !pending && !state.formError && <p role="status">Website content saved.</p>}
    {discardDialog}
    <input type="hidden" name="content" value={JSON.stringify(values)} />
    <fieldset disabled={pending} className="space-y-6">
      <legend className="sr-only">Website content</legend>
      <section className="editor-panel" id="headline-section" aria-labelledby="homepage-title">
        <div className="panel-heading"><span className="section-number" aria-hidden="true">1</span><div><h2 id="homepage-title">Homepage</h2><p>Customize the saved content for your business’s website.</p></div></div>
        <div className="panel-fields"><h3>Hero section</h3><p className="field-help">The headline introduces your business.</p>
        <label htmlFor="headline">Headline (up to 160 characters)</label>
        <input id="headline" className={inputClass} value={values.headline ?? ""} {...accessibility("headline")}
          onChange={event => setValues({ ...values, headline: event.target.value })} />
        {error("headline")}
        </div>
      </section>
      <section className="editor-panel" id="brand-color-section" aria-labelledby="brand-color-title">
        <div className="panel-heading"><span className="section-number" aria-hidden="true">2</span><div><h2 id="brand-color-title">Brand color</h2><p>Choose the accent color for your customer-facing website.</p></div></div>
        <fieldset className="brand-color-options" aria-describedby="brand-color-help">
          <legend className="sr-only">Brand color</legend>
          <p id="brand-color-help" className="field-help">Evergreen is used when no color has been saved.</p>
          {BRAND_COLORS.map(color => <label key={color.name} className="brand-color-option">
            <input type="radio" name="brand-color" value={color.name} checked={(values.brandColor ?? "evergreen") === color.name} onChange={() => setValues({ ...values, brandColor: color.name })} />
            <span className="brand-color-swatch" style={{ backgroundColor: color.value }} aria-hidden="true" />
            <span>{color.label}</span>
          </label>)}
        </fieldset>
      </section>
      <details className="editor-panel introduction-panel" id="introduction-section" open={introductionOpen || Boolean(errorFor("introduction"))} onToggle={event => setIntroductionOpen(event.currentTarget.open)}>
        <summary className="panel-heading"><span className="section-number" aria-hidden="true">3</span><div><span className="panel-title">Introduction</span><span className="panel-description">Add a short introduction about your business.</span></div></summary>
        <div className="panel-fields">
        <label htmlFor="introduction">Introduction (up to 2,000 characters)</label>
        <textarea id="introduction" rows={3} className={inputClass} value={values.introduction ?? ""} {...accessibility("introduction")}
          onChange={event => setValues({ ...values, introduction: event.target.value })} />
        {error("introduction")}
        </div>
      </details>
      <section id="services-section" aria-labelledby="services-label" className="editor-panel space-y-3">
        <div className="panel-heading"><span className="section-number" aria-hidden="true">4</span><div><h2 id="services-label">Services (up to 20)</h2><p>Describe the services your business offers.</p></div></div>
        {error("services")}
        {values.services.length === 0 && <p>No services added.</p>}
        {values.services.map((service, index) => <fieldset key={index} className="space-y-2 rounded border p-3">
          <legend>Service {index + 1}</legend>
          <label htmlFor={`services.${index}.title`}>Service {index + 1} title (up to 120 characters)</label>
          <input id={`services.${index}.title`} className={inputClass} value={service.title} {...accessibility(`services.${index}.title`)}
            onChange={event => setValues({ ...values, services: values.services.map((item, i) => i === index ? { ...item, title: event.target.value } : item) })} />
          {error(`services.${index}.title`)}
          <label htmlFor={`services.${index}.description`}>Service {index + 1} description (up to 1,000 characters)</label>
          <textarea id={`services.${index}.description`} className={inputClass} value={service.description} {...accessibility(`services.${index}.description`)}
            onChange={event => setValues({ ...values, services: values.services.map((item, i) => i === index ? { ...item, description: event.target.value } : item) })} />
          {error(`services.${index}.description`)}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass} aria-label={`Move service ${index + 1} up`} disabled={index === 0} onClick={() => move("services", index, -1)}>Move up</button>
            <button type="button" className={buttonClass} aria-label={`Move service ${index + 1} down`} disabled={index === values.services.length - 1} onClick={() => move("services", index, 1)}>Move down</button>
            <button type="button" className={buttonClass} onClick={() => setValues({ ...values, services: values.services.filter((_, i) => i !== index) })}>Remove service {index + 1}</button>
          </div>
        </fieldset>)}
        <button type="button" className={buttonClass} disabled={values.services.length >= 20}
          onClick={() => setValues({ ...values, services: [...values.services, { title: "", description: "" }] })}>Add service</button>
      </section>
      <section id="areas-section" aria-labelledby="areas-label" className="editor-panel space-y-3">
        <div className="panel-heading"><span className="section-number" aria-hidden="true">5</span><div><h2 id="areas-label">Service areas (up to 50)</h2><p>List the places your business serves.</p></div></div>
        {error("serviceAreas")}
        {values.serviceAreas.length === 0 && <p>No service areas added.</p>}
        {values.serviceAreas.map((area, index) => <div key={index} className="space-y-2 rounded border p-3">
          <label htmlFor={`serviceAreas.${index}`}>Service area {index + 1} (up to 120 characters)</label>
          <input id={`serviceAreas.${index}`} className={inputClass} value={area} {...accessibility(`serviceAreas.${index}`)}
            onChange={event => setValues({ ...values, serviceAreas: values.serviceAreas.map((item, i) => i === index ? event.target.value : item) })} />
          {error(`serviceAreas.${index}`)}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass} aria-label={`Move service area ${index + 1} up`} disabled={index === 0} onClick={() => move("serviceAreas", index, -1)}>Move up</button>
            <button type="button" className={buttonClass} aria-label={`Move service area ${index + 1} down`} disabled={index === values.serviceAreas.length - 1} onClick={() => move("serviceAreas", index, 1)}>Move down</button>
            <button type="button" className={buttonClass} onClick={() => setValues({ ...values, serviceAreas: values.serviceAreas.filter((_, i) => i !== index) })}>Remove service area {index + 1}</button>
          </div>
        </div>)}
        <button type="button" className={buttonClass} disabled={values.serviceAreas.length >= 50}
          onClick={() => setValues({ ...values, serviceAreas: [...values.serviceAreas, ""] })}>Add service area</button>
      </section>
      {state.formError && <div role="alert" className="rounded bg-red-50 p-3 text-red-700">
        <p>{state.formError}</p>
        {state.errors?.filter(item => !/^(headline|introduction|services|serviceAreas)(\.|$)/.test(item.path)).map((item, index) => <p key={index}>{item.message}</p>)}
      </div>}
      <p className="editor-save-note">All sections are optional. Services and areas keep their displayed order. Saving replaces all saved website content; the last save wins.</p>
    </fieldset>
  </form></>;
}
