import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitContactAction } from "./contact-action";
import { submitPublicContactMessage } from "@/lib/website-content/contact";

vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers({ host: "published.localhost" })) }));
vi.mock("@/lib/website-content/contact", () => ({ submitPublicContactMessage: vi.fn(), readPublicContactDetails: vi.fn() }));
import { readPublicContactDetails } from "@/lib/website-content/contact";

const initial = { values: { name: "", phone: "", email: "", message: "", honeypot: "" } };
function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("ROOT_DOMAIN", "localhost"); });

describe("public contact action", () => {
  it("derives the host subdomain and returns success", async () => {
    vi.mocked(submitPublicContactMessage).mockResolvedValue(true);
    await expect(submitContactAction(initial, form({ name: "Visitor", email: "visitor@example.test", message: "Hello" }))).resolves.toMatchObject({ success: true });
    expect(submitPublicContactMessage).toHaveBeenCalledWith(expect.objectContaining({ subdomain: "published", name: "Visitor" }));
  });
  it("preserves typed values and provides the business contact on failure", async () => {
    vi.mocked(submitPublicContactMessage).mockResolvedValue(false);
    vi.mocked(readPublicContactDetails).mockResolvedValue({ phone: "555-0100", email: "owner@example.test" });
    const result = await submitContactAction(initial, form({ name: "Visitor", phone: "555-0199", message: "Please call" }));
    expect(result.values).toMatchObject({ name: "Visitor", phone: "555-0199", message: "Please call" });
    expect(result.formError).toContain("555-0100");
    expect(result.success).toBeUndefined();
  });
  it("passes the honeypot value to the service and never reports success when sending fails", async () => {
    vi.mocked(submitPublicContactMessage).mockResolvedValue(false);
    vi.mocked(readPublicContactDetails).mockResolvedValue({ phone: null, email: null });

    const result = await submitContactAction(initial, form({
      name: "Visitor", email: "visitor@example.test", message: "Hello", contact_check_7: "filled",
    }));

    expect(submitPublicContactMessage).toHaveBeenCalledWith(expect.objectContaining({ honeypot: "filled" }));
    expect(result.success).toBeUndefined();
    expect(result.formError).toBeDefined();
  });
  it("rejects a submission without a phone or email before calling Supabase", async () => {
    const result = await submitContactAction(initial, form({ name: "Visitor", message: "Hello" }));
    expect(result.formError).toMatch(/phone number or email/i);
    expect(submitPublicContactMessage).not.toHaveBeenCalled();
  });
});
