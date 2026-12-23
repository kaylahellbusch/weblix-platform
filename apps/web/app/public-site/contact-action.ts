"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { publicSubdomain } from "@/lib/website-content/host";
import { readPublicContactDetails, submitPublicContactMessage } from "@/lib/website-content/contact";

export type ContactFormValues = { name: string; phone: string; email: string; message: string; honeypot: string };
export type ContactFormState = { values: ContactFormValues; success?: boolean; formError?: string };

const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120),
  phone: z.string().trim().max(255),
  email: z.string().trim().max(255).refine(value => !value || z.email().safeParse(value).success, "Enter a valid email address."),
  message: z.string().trim().min(1, "Enter a message.").max(4000),
  honeypot: z.string(),
}).refine(value => value.phone || value.email, { message: "Enter a phone number or email address." });

function valuesFrom(formData: FormData): ContactFormValues {
  return {
    name: String(formData.get("name") ?? ""), phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""), message: String(formData.get("message") ?? ""),
    honeypot: String(formData.get("contact_check_7") ?? ""),
  };
}

async function fallbackMessage(subdomain: string): Promise<string> {
  try {
    const site = await readPublicContactDetails(subdomain);
    const contacts = [site?.phone && `call ${site.phone}`, site?.email && `email ${site.email}`].filter(Boolean);
    return contacts.length ? `We couldn't send your message. Please ${contacts.join(" or ")}.` : "We couldn't send your message. Please try again later.";
  } catch {
    return "We couldn't send your message. Please try again later.";
  }
}

export async function submitContactAction(_previous: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const values = valuesFrom(formData);
  const parsed = contactSchema.safeParse({ ...values, honeypot: values.honeypot });
  if (!parsed.success) return { values, formError: parsed.error.issues[0]?.message ?? "Please check the form and try again." };

  const subdomain = publicSubdomain((await headers()).get("host"), process.env.ROOT_DOMAIN);
  if (!subdomain) return { values, formError: "We couldn't send your message. Please try again later." };
  let sent = false;
  try {
    sent = await submitPublicContactMessage({ subdomain, ...parsed.data });
  } catch {
    sent = false;
  }
  return sent ? { values, success: true } : { values, formError: await fallbackMessage(subdomain) };
}
