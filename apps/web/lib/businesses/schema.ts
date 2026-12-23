import { z } from "zod";
import { publishingSchema } from "./publishing";

const optionalTrimmedText = z.preprocess((value) => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}, z.string().max(255).optional());

const formWebsiteSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (/^https?:\/\//i.test(trimmed) || /^[a-z][a-z\d+.-]*:/i.test(trimmed) || /\s/.test(trimmed) || !trimmed.includes(".")) {
      return trimmed;
    }
    return `https://${trimmed}`;
  },
  z
    .string()
    .url("Enter a valid URL, like example.com.")
    .refine((value) => {
      try {
        const url = new URL(value);
        return /^https?:$/.test(url.protocol) && url.hostname.includes(".");
      } catch {
        return false;
      }
    }, "Enter a valid URL, like example.com.")
    .optional(),
);

export const createBusinessSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Business name is required.")
    .max(120, "Business name must be 120 characters or less."),
  industry: z
    .string()
    .trim()
    .min(1, "Industry is required.")
    .max(120, "Industry must be 120 characters or less."),
  phone: optionalTrimmedText,
  email: z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return undefined;
      }

      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    },
    z.string().email("Enter a valid email address.").optional(),
  ),
  website: z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return undefined;
      }

      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    },
    z
      .string()
      .url("Enter a valid URL, including http:// or https://.")
      .optional(),
  ),
  city: optionalTrimmedText,
  state: optionalTrimmedText,
});

export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;

const createBusinessFormSchema = createBusinessSchema.extend({ website: formWebsiteSchema });

export const CREATE_BUSINESS_FIELDS = [
  "name",
  "industry",
  "phone",
  "email",
  "website",
  "city",
  "state",
] as const;

export function parseCreateBusinessInput(formData: FormData) {
  return createBusinessFormSchema.safeParse({
    name: formData.get("name"),
    industry: formData.get("industry") ?? "roofing",
    phone: formData.get("phone"),
    email: formData.get("email"),
    website: formData.get("website"),
    city: formData.get("city"),
    state: formData.get("state"),
  });
}

export const updateBusinessSchema = createBusinessSchema.and(publishingSchema);
export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;
const updateBusinessFormSchema = createBusinessFormSchema.and(publishingSchema);
export function parseUpdateBusinessInput(formData: FormData) {
  return updateBusinessFormSchema.safeParse({
    ...Object.fromEntries(CREATE_BUSINESS_FIELDS.map((field) => [field, formData.get(field)])),
    industry: formData.get("industry") ?? "roofing",
    subdomain: formData.get("subdomain") ?? "",
    published: formData.get("published") === "on",
  });
}
