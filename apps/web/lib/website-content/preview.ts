import { z } from "zod";
import type { Business } from "@/lib/businesses/repository";
import { websiteContentSchema, type WebsiteContent } from "./schema";

export type PreviewBusinessFacts = Pick<Business,
  "name" | "industry" | "phone" | "email" | "website" | "city" | "state"
>;

export type WebsitePreview = {
  business: PreviewBusinessFacts;
  headline: string;
  introduction?: string;
  services?: WebsiteContent["services"];
  serviceAreas?: WebsiteContent["serviceAreas"];
  brandColor?: WebsiteContent["brandColor"];
  actions: { phone?: string; email?: string; website?: string };
};

export function safeContactActions(contact: Pick<PreviewBusinessFacts, "phone" | "email" | "website">): WebsitePreview["actions"] {
  const actions: WebsitePreview["actions"] = {};
  const phone = contact.phone?.trim();
  // Conservative dialable subset; arbitrary stored text must not become a URI.
  if (phone && /^\+?[0-9 () .-]+$/.test(phone) && /[0-9]/.test(phone)) {
    actions.phone = `tel:${phone.replace(/[ () .-]/g, "")}`;
  }
  const email = contact.email?.trim();
  if (email && z.email().safeParse(email).success) {
    actions.email = `mailto:${encodeURIComponent(email)}`;
  }
  const website = contact.website?.trim();
  if (website && z.url({ protocol: /^https?$/ }).safeParse(website).success) {
    actions.website = website;
  }
  return actions;
}

/** Validates optional content and returns a fresh, side-effect-free preview model. */
export function toWebsitePreview(
  business: PreviewBusinessFacts,
  content?: unknown,
): WebsitePreview {
  const parsed = websiteContentSchema.parse(content === undefined ? {} : content);
  const actions = safeContactActions(business);
  return {
    business: {
      name: business.name, industry: business.industry, phone: business.phone,
      email: business.email, website: business.website, city: business.city, state: business.state,
    },
    headline: parsed.headline ?? business.name,
    ...(parsed.introduction ? { introduction: parsed.introduction } : {}),
    ...(parsed.services.length ? { services: parsed.services } : {}),
    ...(parsed.serviceAreas.length ? { serviceAreas: parsed.serviceAreas } : {}),
    ...(parsed.brandColor ? { brandColor: parsed.brandColor } : {}),
    actions,
  };
}
