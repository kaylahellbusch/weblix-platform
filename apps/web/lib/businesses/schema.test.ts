import { describe, expect, it } from "vitest";
import { createBusinessSchema, parseCreateBusinessInput } from "@/lib/businesses/schema";

function buildFormData(fields: Record<string, string>) {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    formData.set(key, value);
  });
  return formData;
}

describe("parseCreateBusinessInput", () => {
  it("accepts valid business input", () => {
    const result = parseCreateBusinessInput(
      buildFormData({
        name: "Acme Roofing",
        industry: "roofing",
        email: "owner@example.com",
        website: "https://acme.example.com",
      }),
    );

    expect(result.success).toBe(true);
  });

  it("normalizes bare domains for forms without loosening CSV validation", () => {
    const bare = parseCreateBusinessInput(buildFormData({ name: "Maria's Roofing", industry: "roofing", website: "mariasroofing.com" }));
    const http = parseCreateBusinessInput(buildFormData({ name: "Maria's Roofing", industry: "roofing", website: "http://mariasroofing.com" }));
    expect(bare.success && bare.data.website).toBe("https://mariasroofing.com");
    expect(http.success && http.data.website).toBe("http://mariasroofing.com");
    expect(createBusinessSchema.safeParse({ name: "Maria's Roofing", industry: "roofing", website: "mariasroofing.com" }).success).toBe(false);
  });

  it.each(["marias roofing.com", "localhost", "javascript:alert(1)", "ftp://mariasroofing.com"])("rejects non-web website input %s", (website) => {
    const result = parseCreateBusinessInput(buildFormData({ name: "Maria's Roofing", industry: "roofing", website }));
    expect(result.success).toBe(false);
  });

  it("rejects an email address in website input", () => {
    const result = parseCreateBusinessInput(buildFormData({ name: "Maria's Roofing", industry: "roofing", website: "maria@example.com" }));
    expect(result.success).toBe(false);
  });

  it("rejects missing required name", () => {
    const result = parseCreateBusinessInput(
      buildFormData({
        name: "",
        industry: "roofing",
      }),
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.name?.[0]).toMatch(/required/i);
    }
  });

  it("rejects invalid optional email and website", () => {
    const result = parseCreateBusinessInput(
      buildFormData({
        name: "Acme Roofing",
        industry: "roofing",
        email: "not-an-email",
        website: "notaurl",
      }),
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(fields.email?.[0]).toMatch(/valid email/i);
      expect(fields.website?.[0]).toMatch(/valid url/i);
    }
  });

});
