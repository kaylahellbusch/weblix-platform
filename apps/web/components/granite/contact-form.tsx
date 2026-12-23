"use client";

import { useActionState } from "react";
import type { ContactFormState } from "@/app/public-site/contact-action";
import styles from "./preview.module.css";

const initialState: ContactFormState = { values: { name: "", phone: "", email: "", message: "", honeypot: "" } };

export function ContactForm({ action }: { action: (state: ContactFormState, formData: FormData) => Promise<ContactFormState> }) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const values = state.values;
  return <div className={styles.contactForm}>
    {state.success ? <p role="status">Thanks — your message was sent. If it&apos;s urgent, please call or email us.</p> : <form action={formAction} aria-describedby="contact-form-help">
      <h3>Send us a message</h3>
      <p id="contact-form-help">We’ll get back to you as soon as we can.</p>
      <label>Name<input name="name" defaultValue={values.name} autoComplete="name" required /></label>
      <label>Phone<input name="phone" type="tel" defaultValue={values.phone} autoComplete="tel" /></label>
      <label>Email<input name="email" type="email" defaultValue={values.email} autoComplete="email" /></label>
      <p className={styles.contactFormHint}>Add a phone number or email address.</p>
      <label>Message<textarea name="message" defaultValue={values.message} required /></label>
      <label className={styles.contactFormHoneypot}>Leave this blank<input name="contact_check_7" tabIndex={-1} autoComplete="off" aria-hidden="true" /></label>
      {state.formError && <p role="alert">{state.formError}</p>}
      <button type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>}
  </div>;
}
